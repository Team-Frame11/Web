
import { useEffect, useState } from "react";

export default function useFetch(fn, deps, enabled = true) {
    const [state, setState] = useState({
        data: null,
        loading: true,
        error: null,
    });

    useEffect(() => {
        let alive = true;

        if (!enabled) {
            setState((s) => ({
                ...s,
                loading: true,
                error: null,
            }));

            return () => {
                alive = false;
            };
        }

        setState((s) => ({
            ...s,
            loading: true,
            error: null,
        }));

        fn()
            .then((data) => {
                if (alive) {
                    setState({
                        data,
                        loading: false,
                        error: null,
                    });
                }
            })
            .catch((error) => {
                if (alive) {
                    setState({
                        data: null,
                        loading: false,
                        error,
                    });
                }
            });

        return () => {
            alive = false;
        };
    }, [...deps, enabled]);

    return state;
}
