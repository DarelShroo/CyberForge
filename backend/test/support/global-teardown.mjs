export default async function teardown() {
  await Promise.all((globalThis.__containers ?? []).map((c) => c.stop()));
}
