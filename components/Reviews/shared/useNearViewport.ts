import { RefObject, useEffect, useState } from "react";

/**
 * True once the element is within ~one screen of the viewport. AllRise
 * scrolls inside the layout's <main>; a null root still works because it
 * intersects against the viewport.
 */
export const useNearViewport = (ref: RefObject<HTMLElement>) => {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near) return;
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, near]);
  return near;
};
