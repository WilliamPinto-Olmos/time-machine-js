// src/index.ts
var _realDateNow = Date.now.bind(Date);
var state = {
  isActive: false,
  mode: null,
  offset: null,
  frozenTimestamp: null
};
function travel(timestamp, mode) {
  state.isActive = true;
  state.mode = mode;
  if (mode === "frozen") {
    state.frozenTimestamp = timestamp;
    state.offset = null;
    Date.now = () => state.frozenTimestamp;
  } else {
    state.frozenTimestamp = null;
    state.offset = timestamp - _realDateNow();
    Date.now = () => _realDateNow() + state.offset;
  }
}
function returnToPresent() {
  state.isActive = false;
  state.mode = null;
  state.offset = null;
  state.frozenTimestamp = null;
  Date.now = _realDateNow;
}
function getOffset() {
  if (!state.isActive) return null;
  return state.mode === "frozen" ? state.frozenTimestamp : state.offset;
}
function isActive() {
  return state.isActive;
}
function getMode() {
  return state.mode;
}
function save(storageKey = "__timeMachine__") {
  if (typeof localStorage === "undefined" || !state.isActive) return;
  const savedState = {
    mode: state.mode,
    value: state.mode === "frozen" ? state.frozenTimestamp : state.offset
  };
  localStorage.setItem(storageKey, JSON.stringify(savedState));
}
function restore(storageKey = "__timeMachine__") {
  if (typeof localStorage === "undefined") return false;
  const data = localStorage.getItem(storageKey);
  if (!data) return false;
  try {
    const savedState = JSON.parse(data);
    if (savedState.mode === "frozen") {
      travel(savedState.value, "frozen");
    } else {
      const targetTimestamp = _realDateNow() + savedState.value;
      travel(targetTimestamp, "flowing");
    }
    return true;
  } catch {
    return false;
  }
}
export {
  getMode,
  getOffset,
  isActive,
  restore,
  returnToPresent,
  save,
  travel
};
