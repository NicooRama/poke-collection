import {useEffect, useState } from "react";

export const useStickyActive = (offset: number) => {
    const [stickyActive, setStickyActive] = useState(false);

    useEffect(() => {
        const scrollHandler = () => {
            setStickyActive(window.scrollY > offset);
        };
        window.addEventListener('scroll', scrollHandler);
        return () => window.removeEventListener('scroll', scrollHandler);
    }, [stickyActive]);

    return stickyActive;
}
