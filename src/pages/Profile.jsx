import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { changePassword, logout as logoutApi } from "../api/authApi";
import { getProfile, updateProfile, uploadProfileImage } from "../api/profileApi";
import { useAuth } from "../auth/AuthContext";

function Profile() {
  const navigate = useNavigate();
  const { user, isLoggedIn, isAuthLoading, logout, updateUser: updateSessionUser } = useAuth();
  const imageInputRef = useRef(null);
  const passwordRequestRef = useRef(false);
  const saveRequestRef = useRef(false);
  const profileLoadVersion = useRef(0);
  const [savedProfile, setSavedProfile] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [profileImage, setProfileImage] = useState("");
  const [profileOverrides, setProfileOverrides] = useState({});
  const [activeField, setActiveField] = useState("");
  // 서버의 name 필드를 이름 입력창과 연결합니다.
  const originalName = savedProfile?.name ?? user?.name ?? "";
  const profile = {
    name: profileOverrides.name ?? originalName,
    username: user?.username ?? "",
    email: user?.email ?? "",
  };
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [passwordPending, setPasswordPending] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState(null);
  const [pending, setPending] = useState(false);
  const [logoutPending, setLogoutPending] = useState(false);
  const [logoutMessage, setLogoutMessage] = useState("");
  const [message, setMessage] = useState("");
  const busy = pending || logoutPending || passwordPending;
  const hasChanges =
    profile.name !== originalName || Boolean(imageFile);

  useEffect(() => {
    if (!isLoggedIn) return;
    let active = true;
    const version = ++profileLoadVersion.current;
    getProfile().then((data) => {
      if (active && version === profileLoadVersion.current) setSavedProfile(data);
    }).catch((error) => {
      if (active && version === profileLoadVersion.current) setMessage(error.response?.data?.message || "프로필 사진을 불러오지 못했습니다. 다시 시도해 주세요.");
    });
    return () => { active = false; };
  }, [isLoggedIn, user?.userId]);

  // 선택한 미리보기 이미지 URL은 교체되거나 페이지를 나갈 때 해제합니다.
  useEffect(() => {
    return () => {
      if (profileImage) URL.revokeObjectURL(profileImage);
    };
  }, [profileImage]);

  // 선택한 프로필 사진을 페이지에서 미리 보여줍니다.
  function handleImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      event.target.value = "";
      setMessage("JPG, PNG, WebP 사진만 선택할 수 있습니다.");
      return;
    }

    if (file.size === 0 || file.size > 5 * 1024 * 1024) {
      event.target.value = "";
      setMessage("프로필 사진은 0바이트 초과, 5MB 이하여야 합니다.");
      return;
    }
    setImageFile(file);
    setProfileImage(URL.createObjectURL(file));
    setMessage("");
  }

  function handleCancel() {
    setProfileOverrides({});
    setImageFile(null);
    setProfileImage("");
    setActiveField("");
    if (imageInputRef.current) imageInputRef.current.value = "";
    setMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    if (profile.name.trim().length < 2 || profile.name.trim().length > 20) {
      setMessage("이름을 2~20자로 입력해 주세요.");
      return;
    }
    if (!hasChanges || saveRequestRef.current) return;
    saveRequestRef.current = true;
    profileLoadVersion.current += 1;
    setPending(true);
    setMessage("");
    try {
      if (profile.name !== originalName) {
        const current = savedProfile || await getProfile();
        const updated = await updateProfile({ ...current, name: profile.name.trim() });
        setSavedProfile(updated);
        updateSessionUser(updated);
        setProfileOverrides({});
      }
      if (imageFile) {
        const updated = await uploadProfileImage(imageFile);
        setSavedProfile(updated);
        updateSessionUser(updated);
        setImageFile(null);
        setProfileImage("");
        if (imageInputRef.current) imageInputRef.current.value = "";
      }
      setMessage("프로필을 저장했습니다.");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "프로필 저장에 실패했습니다.",
      );
    } finally {
      saveRequestRef.current = false;
      setPending(false);
    }
  }

  function togglePasswordForm() {
    if (busy) return;
    setPasswordOpen((open) => !open);
    setCurrentPassword("");
    setNewPassword("");
    setPasswordConfirmation("");
    setPasswordFeedback(null);
    setActiveField("");
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    if (busy || passwordRequestRef.current) return;

    let validationMessage = "";
    if (!currentPassword || /\s/u.test(currentPassword)) {
      validationMessage = "현재 비밀번호를 공백 없이 입력해 주세요.";
    } else if (!newPassword || /\s/u.test(newPassword)) {
      validationMessage = "새 비밀번호를 공백 없이 입력해 주세요.";
    } else if (newPassword.length < 8 || newPassword.length > 72) {
      validationMessage = "새 비밀번호는 8~72자로 입력해 주세요.";
    } else if (new TextEncoder().encode(newPassword).length > 72) {
      validationMessage = "새 비밀번호는 UTF-8 기준 72바이트 이하여야 합니다.";
    } else if (newPassword !== passwordConfirmation) {
      validationMessage = "새 비밀번호와 비밀번호 확인이 일치하지 않습니다.";
    }
    if (validationMessage) {
      setPasswordFeedback({ type: "error", message: validationMessage });
      return;
    }

    passwordRequestRef.current = true;
    setPasswordPending(true);
    setPasswordFeedback(null);
    try {
      // 요청 규격에 따라 현재 비밀번호는 password로 보내고, 확인 입력값은 보내지 않습니다.
      const result = await changePassword({ password: currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setPasswordConfirmation("");
      setPasswordOpen(false);
      setPasswordFeedback({
        type: "success",
        message: typeof result?.message === "string" ? result.message : "비밀번호가 변경되었습니다.",
      });
    } catch (error) {
      setPasswordFeedback({
        type: "error",
        message: error.response?.data?.message ||
          (error.response?.status === 401
            ? "로그인 상태를 확인할 수 없습니다. 다시 로그인해 주세요."
            : "비밀번호를 변경하지 못했습니다. 잠시 후 다시 시도해 주세요."),
      });
    } finally {
      passwordRequestRef.current = false;
      setPasswordPending(false);
    }
  }

  async function handleLogout() {
    if (busy) return;
    setLogoutPending(true);
    setLogoutMessage("");
    try {
      // 서버의 쿠키와 메모리 토큰을 정리한 후 화면의 로그인 상태도 해제합니다.
      await logoutApi();
      logout();
      navigate("/home", { replace: true });
    } catch (error) {
      setLogoutMessage(
        error.response?.data?.message || "로그아웃하지 못했습니다. 다시 시도해 주세요.",
      );
    } finally {
      setLogoutPending(false);
    }
  }

  if (isAuthLoading) return <main className="flex min-h-[60vh] items-center justify-center text-gray-500">로그인 상태를 확인하는 중입니다…</main>;

  if (!isLoggedIn) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-white px-4">
        <p className="text-sm text-gray-600">
          프로필을 확인하려면 <Link className="text-orange-500 underline" to="/login">로그인</Link>해 주세요.
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-[70vh] bg-white px-4 py-10 text-[#333] sm:px-8 sm:py-14 lg:px-14 lg:py-16 2xl:px-20">
      <div className="mx-auto w-full max-w-[88rem]">
        <div className="mb-8 flex items-center justify-between gap-4">
          <h1 className="border-l-4 border-orange-500 pl-4 text-2xl font-semibold sm:text-3xl">
            프로필 변경
          </h1>
          <button
            type="button"
            onClick={handleLogout}
            disabled={busy}
            aria-busy={logoutPending}
            className="shrink-0 rounded-lg border border-gray-300 px-5 py-3 text-base font-medium text-gray-700 transition hover:border-orange-400 hover:text-orange-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {logoutPending ? "로그아웃 중…" : "로그아웃"}
          </button>
        </div>
        {logoutMessage && <p role="alert" className="mb-6 text-sm text-red-600">{logoutMessage}</p>}

        <div className="grid gap-10 md:min-h-[50vh] md:grid-cols-[minmax(280px,0.85fr)_minmax(0,1.15fr)] md:items-stretch md:gap-16 xl:gap-24">
          <div className="flex justify-center md:items-center md:justify-start md:pl-[clamp(0rem,4vw,4rem)]">
            <button
              type="button"
              disabled={busy}
              onClick={() => imageInputRef.current?.click()}
              className="group relative flex aspect-square w-72 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-[#f4f4f4] text-center text-base text-gray-600 transition  sm:w-80 lg:w-96"
            >
              {(profileImage || savedProfile?.profileImageUrl || user?.profileImageUrl) ? (
                <img
                  src={profileImage || savedProfile?.profileImageUrl || user?.profileImageUrl}
                  alt={imageFile ? "선택한 프로필 사진 미리보기" : "프로필 사진"}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : null}
              <span className="relative z-10 flex flex-col items-center gap-4 rounded-xl bg-white/75 px-6 py-5 sm:px-8 sm:py-6">
                <span aria-hidden="true" className="text-5xl leading-none sm:text-6xl">＋</span>
                <span>변경할 프로필 사진을<br />업로드해 주세요.</span>
              </span>
            </button>
            <input
              ref={imageInputRef}
              type="file"
              disabled={busy}
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="sr-only"
              aria-label="프로필 사진 선택"
            />
          </div>

          <div className="flex flex-col justify-between space-y-6 md:space-y-0">
            <ProfileField
              id="profile-name"
              form="profile-details-form"
              label="이름"
              value={profile.name}
              onChange={(event) =>
                setProfileOverrides((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              maxLength={20}
              placeholder="이름을 입력해 주세요"
              editable={!busy}
              active={activeField === "name"}
              onFocus={() => setActiveField("name")}
              onBlur={() => setActiveField("")}
              onValueChange={() => setMessage("")}
            />

            <ProfileField
              id="profile-username"
              form="profile-details-form"
              label="아이디"
              value={profile.username}
              placeholder="아이디 정보 없음"
              active={activeField === "username"}
              onFocus={() => setActiveField("username")}
              onBlur={() => setActiveField("")}
            />

            <ProfileField
              id="profile-email"
              form="profile-details-form"
              label="이메일"
              value={profile.email}
              placeholder="이메일 정보 없음"
              active={activeField === "email"}
              onFocus={() => setActiveField("email")}
              onBlur={() => setActiveField("")}
            />
            <div className="pt-4">
              <button
                type="button"
                disabled={busy}
                aria-expanded={passwordOpen}
                aria-controls="profile-password-fields"
                onClick={togglePasswordForm}
                className="rounded-lg border border-gray-300 px-5 py-3 text-base font-medium text-gray-700 transition hover:border-orange-400 hover:text-orange-500 disabled:opacity-50"
              >{passwordOpen ? "비밀번호 변경 취소" : "비밀번호 변경"}</button>
              {passwordOpen && (
                <form id="profile-password-fields" onSubmit={handlePasswordSubmit} aria-busy={passwordPending} className="mt-6 space-y-5">
                  <p className="text-sm text-gray-500">새 비밀번호는 공백 없이 8~72자, UTF-8 기준 72바이트 이하로 입력해 주세요.</p>
                  <ProfileField
                    id="profile-current-password"
                    label="현재 비밀번호"
                    type="password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    autoComplete="current-password"
                    editable={!busy}
                    active={activeField === "currentPassword"}
                    onFocus={() => setActiveField("currentPassword")}
                    onBlur={() => setActiveField("")}
                    onValueChange={() => setPasswordFeedback(null)}
                  />
                  <ProfileField
                    id="profile-new-password"
                    label="새 비밀번호"
                    type="password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    autoComplete="new-password"
                    maxLength={72}
                    editable={!busy}
                    active={activeField === "newPassword"}
                    onFocus={() => setActiveField("newPassword")}
                    onBlur={() => setActiveField("")}
                    onValueChange={() => setPasswordFeedback(null)}
                  />
                  <ProfileField
                    id="profile-password-confirmation"
                    label="새 비밀번호 확인"
                    type="password"
                    value={passwordConfirmation}
                    onChange={(event) => setPasswordConfirmation(event.target.value)}
                    autoComplete="new-password"
                    maxLength={72}
                    editable={!busy}
                    active={activeField === "passwordConfirmation"}
                    onFocus={() => setActiveField("passwordConfirmation")}
                    onBlur={() => setActiveField("")}
                    onValueChange={() => setPasswordFeedback(null)}
                  />
                  <button type="submit" disabled={busy} className="rounded-lg bg-[#ffad36] px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-500 disabled:cursor-wait disabled:opacity-50">
                    {passwordPending ? "변경 중…" : "비밀번호 변경 저장"}
                  </button>
                </form>
              )}
              {passwordFeedback && (
                <p role={passwordFeedback.type === "error" ? "alert" : "status"} className={`mt-4 text-sm ${passwordFeedback.type === "error" ? "text-red-600" : "text-green-700"}`}>
                  {passwordFeedback.message}
                </p>
              )}
            </div>
          </div>
        </div>

        {message && !hasChanges && <p role="status" className="mt-6 text-base text-gray-700">{message}</p>}

        <form
          id="profile-details-form"
          onSubmit={handleSubmit}
          aria-hidden={!hasChanges}
          inert={!hasChanges}
          className={`mx-auto w-full overflow-hidden transition-all duration-300 ease-out motion-reduce:transition-none ${hasChanges ? "mt-10 max-h-40 translate-y-0 opacity-100" : "mt-0 max-h-0 -translate-y-3 opacity-0"}`}
        >
          <div className="flex flex-col gap-4 rounded-2xl border border-orange-100 bg-orange-50/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
            <p className="min-w-0 flex-1 text-base font-medium text-gray-700 sm:text-lg">
              {message || "변경사항을 저장하시겠습니까?"}
            </p>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <button
                type="submit"
                disabled={busy}
                className="min-w-20 rounded-lg bg-[#ffad36] px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-500 sm:min-w-24"
              >
                {pending ? "저장 중…" : "저장"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleCancel}
                className="min-w-20 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 sm:min-w-24"
              >
                취소
              </button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}

function ProfileField({
  id,
  form,
  label,
  value,
  placeholder,
  editable = false,
  type = "text",
  onChange,
  autoComplete,
  maxLength,
  active = false,
  onFocus,
  onBlur,
  onValueChange,
}) {
  const floating = active || Boolean(value);
  return (
    <div className="relative h-20">
      <input
        id={id}
        form={form}
        type={type}
        value={value}
        onChange={onChange}
        onFocus={onFocus}
        onBlur={onBlur}
        onChangeCapture={onValueChange}
        readOnly={!editable}
        autoComplete={autoComplete}
        maxLength={maxLength}
        placeholder=" "
        className={`peer h-full w-full border-b bg-transparent px-2 pb-3 pt-9 text-left text-[clamp(1rem,1.3vw,1.25rem)] outline-none transition-colors placeholder:text-transparent focus:border-orange-500 ${active ? "border-orange-500" : "border-gray-400"} ${editable ? "text-gray-800" : "text-gray-500"}`}
      />
      <label
        htmlFor={id}
        className={`absolute left-2 cursor-text text-[clamp(1rem,1.3vw,1.25rem)] transition-[top,color] duration-150 motion-reduce:transition-none ${floating ? "top-2" : "top-9"} ${active ? "text-orange-500" : "text-gray-500"}`}
      >
        {label}
      </label>
      {placeholder && !value && !active && (
        <span className="pointer-events-none absolute bottom-1 right-2 text-[clamp(0.875rem,1.1vw,1.125rem)] text-gray-300">
          {placeholder}
        </span>
      )}
    </div>
  );
}

export default Profile;
