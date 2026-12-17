import { useEffect, useRef, useState } from "react";
import { useBlocker } from "react-router";

export function useUnsavedChanges() {
  const dirtyRef = useRef(false);
  const [openManual, setOpenManual] = useState(false);
  const [revision, setRevision] = useState(0);
  const leaveRef = useRef<(() => void) | null>(null);
  const blocker = useBlocker(() => dirtyRef.current);

  useEffect(() => {
    if (!dirtyRef.current) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [revision]);

  function touch() {
    if (dirtyRef.current) return;
    dirtyRef.current = true;
    setRevision((value) => value + 1);
  }

  function markClean() {
    dirtyRef.current = false;
    setRevision((value) => value + 1);
  }

  function requestLeave(leave: () => void) {
    if (!dirtyRef.current) {
      leave();
      return;
    }
    leaveRef.current = leave;
    setOpenManual(true);
  }

  function keepEditing() {
    setOpenManual(false);
    leaveRef.current = null;
    if (blocker.state === "blocked") blocker.reset();
  }

  function discard() {
    markClean();
    setOpenManual(false);
    const leave = leaveRef.current;
    leaveRef.current = null;
    if (blocker.state === "blocked") blocker.proceed();
    else leave?.();
  }

  async function saveAndLeave(save: () => Promise<void>) {
    dirtyRef.current = false;
    if (blocker.state === "blocked") blocker.reset();
    setOpenManual(false);
    leaveRef.current = null;
    try {
      await save();
    } catch {
      dirtyRef.current = true;
      setRevision((value) => value + 1);
    }
  }

  return {
    touch,
    markClean,
    requestLeave,
    open: openManual || blocker.state === "blocked",
    keepEditing,
    discard,
    saveAndLeave,
  };
}
