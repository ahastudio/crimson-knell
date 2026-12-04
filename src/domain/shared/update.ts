/**
 * 없는 필드나 틀린 타입을 컴파일 때 막는 `Object.assign`.
 */
export function update<T extends object>(target: T, changes: Partial<T>): void {
  Object.assign(target, changes);
}
