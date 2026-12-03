/**
 * 대상 객체의 필드를 덮어쓴다. Object.assign과 달리 없는 필드나 틀린 타입을 컴파일 때 막는다.
 */
export function update<T extends object>(target: T, changes: Partial<T>): void {
  Object.assign(target, changes);
}
