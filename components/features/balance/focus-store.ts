import { create } from "zustand";
import { FOCUS_START, type FocusState } from "@/lib/focus";

// Lives outside the components, so the countdown survives moving to another page.
// BackgroundTasks finishes sessions; FocusTimer shows and controls them.
export const useFocusTimer = create<FocusState>(() => FOCUS_START);
