export type Option = { label: string; value: string };
export type AddressRow = {
  id: string;
  city: string;
  street: string;
  zip: string;
};
export type ContactRow = { id: string; type: "email" | "phone"; value: string };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const randFail = (p = 0.1) => Math.random() < p;

export async function fetchCountries(search = ""): Promise<Option[]> {
  await sleep(400 + Math.random() * 700);
  if (randFail(0.05)) throw new Error("Countries API error");
  const all = [
    { label: "Kazakhstan", value: "kz" },
    { label: "United States", value: "us" },
    { label: "Germany", value: "de" },
    { label: "France", value: "fr" },
    { label: "Japan", value: "jp" },
    { label: "Korea", value: "kr" },
    { label: "Canada", value: "ca" },
  ];
  const s = search.trim().toLowerCase();
  return s ? all.filter((o) => o.label.toLowerCase().includes(s)) : all;
}

export async function fetchUsers(search = ""): Promise<Option[]> {
  await sleep(350 + Math.random() * 900);
  if (randFail(0.07)) throw new Error("Users API error");
  const base = Array.from({ length: 80 }).map((_, i) => ({
    label: `User ${i + 1}`,
    value: `user_${i + 1}`,
  }));
  const s = search.trim().toLowerCase();
  return s
    ? base.filter((o) => o.label.toLowerCase().includes(s))
    : base.slice(0, 15);
}

export async function fetchAddresses(): Promise<AddressRow[]> {
  await sleep(600 + Math.random() * 1000);
  if (randFail(0.08)) throw new Error("Addresses API error");
  return [
    { id: "a1", city: "Astana", street: "Mangilik El", zip: "010000" },
    { id: "a2", city: "Almaty", street: "Abay", zip: "050000" },
  ];
}

export async function validateEmailAsync(
  email: string
): Promise<string | undefined> {
  await sleep(250 + Math.random() * 500);
  if (!email) return "Email is required";
  if (!email.includes("@")) return "Email is invalid";
  if (email.toLowerCase().includes("taken")) return "Email already taken";
  return undefined;
}

export async function saveDraft(payload: unknown): Promise<{ ok: true }> {
  await sleep(650 + Math.random() * 900);
  if (randFail(0.12)) throw new Error("Save failed (random)");
  // eslint-disable-next-line no-console
  console.log("SAVED", payload);
  return { ok: true };
}
