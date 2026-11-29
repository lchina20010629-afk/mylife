export const THEME_STORAGE_KEY = "mylife-theme";

export const THEME_CHOICES = [
  { id: "system", label: "跟随系统", hint: "白天用浅色经典，夜里用夜色" },
  { id: "classic", label: "浅色经典", hint: "象牙纸，朱砂一点" },
  { id: "luxe", label: "夜色", hint: "墨黑与香槟金" },
  { id: "paper", label: "暖纸", hint: "像一本旧刊物" },
  { id: "tide", label: "潮青", hint: "海潮与青墨" },
] as const;

export type ThemeChoice = (typeof THEME_CHOICES)[number]["id"];
export type ResolvedTheme = Exclude<ThemeChoice, "system">;

export const THEME_COLORS: Record<ResolvedTheme, string> = {
  classic: "#F3EEE4",
  luxe: "#110F0C",
  paper: "#EFE3D2",
  tide: "#E5EEEF",
};

export function isThemeChoice(value: string | null | undefined): value is ThemeChoice {
  return THEME_CHOICES.some((item) => item.id === value);
}

export function resolveTheme(choice: ThemeChoice, prefersDark: boolean): ResolvedTheme {
  if (choice === "system") return prefersDark ? "luxe" : "classic";
  return choice;
}

export const THEME_BOOT = `(()=>{try{var k=${JSON.stringify(THEME_STORAGE_KEY)};var c=localStorage.getItem(k)||"system";var ok={classic:1,luxe:1,paper:1,tide:1,system:1};if(!ok[c])c="system";var dark=matchMedia("(prefers-color-scheme: dark)").matches;var t=c==="system"?(dark?"luxe":"classic"):c;var root=document.documentElement;root.dataset.theme=t;root.dataset.themeChoice=c;root.style.colorScheme=t==="luxe"?"dark":"light";var colors=${JSON.stringify(THEME_COLORS)};document.querySelectorAll('meta[name="theme-color"]').forEach(function(node){node.setAttribute("content",colors[t]);});}catch(e){}})();`;
