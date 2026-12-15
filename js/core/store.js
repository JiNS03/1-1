/**
 * 아주 작은 상태 저장소 (React의 useState / Redux 흐름을 단순화한 것)
 *
 *   이벤트 → setState / updateSlice → 구독자(subscribe) 호출 → render
 *
 * 상태는 항상 "새 객체"로 바꾼다(불변 업데이트). 그래서 이전 값과 === 비교만으로
 * 어떤 조각(slice)이 바뀌었는지 알 수 있고, 바뀐 부분만 다시 그린다.
 */
export const createStore = (initialState) => {
  let state = initialState;
  const listeners = new Set();

  const getState = () => state;

  const setState = (patch) => {
    const prev = state;
    const next = typeof patch === "function" ? patch(prev) : patch;
    state = { ...prev, ...next };
    listeners.forEach((listener) => listener(state, prev));
  };

  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  return { getState, setState, subscribe };
};

/** state[key] 객체의 일부만 바꾼다: updateSlice(store, "projects", { filter: "Python" }) */
export const updateSlice = (store, key, patch) => {
  store.setState((state) => ({
    [key]: { ...state[key], ...(typeof patch === "function" ? patch(state[key]) : patch) },
  }));
};

/**
 * 선택한 값이 바뀔 때만 render를 호출한다. 처음 한 번은 즉시 그린다.
 * watch(store, (s) => s.theme, (theme, prevTheme) => { ... })
 */
export const watch = (store, selector, render) => {
  let current = selector(store.getState());
  render(current, undefined);

  return store.subscribe((state) => {
    const next = selector(state);
    if (Object.is(next, current)) return;
    const prev = current;
    current = next;
    render(next, prev);
  });
};
