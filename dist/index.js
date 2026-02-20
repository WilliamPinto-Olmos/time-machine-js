"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  getMode: () => getMode,
  getOffset: () => getOffset,
  isActive: () => isActive,
  restore: () => restore,
  returnToPresent: () => returnToPresent,
  save: () => save,
  travel: () => travel
});
module.exports = __toCommonJS(index_exports);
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  getMode,
  getOffset,
  isActive,
  restore,
  returnToPresent,
  save,
  travel
});
