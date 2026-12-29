import Globe from "lucide-react-native/icons/globe";
import Mail from "lucide-react-native/icons/mail";
import Share2 from "lucide-react-native/icons/share-2";
import Star from "lucide-react-native/icons/star";
import { GithubIcon, LinkedinIcon } from "@/assets/icon";

export const THEME_OPTIONS = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

const APP_PACKAGE = "com.ahmerdock.payslice";
export const FEEDBACK_EMAIL = "contact@ahmerdock.com";
export const FEEDBACK_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSe0dMwJ-ffCD5dWVR_1Ewh2nbogp6yOiwrN1Fly2HBmrqgD_Q/viewform";
export const PLAY_STORE_APP_URL = `market://details?id=${APP_PACKAGE}`;
export const PLAY_STORE_WEB_URL = `https://play.google.com/store/apps/details?id=${APP_PACKAGE}`;
// Leave empty to hide the privacy policy row in Settings.
export const PRIVACY_POLICY_URL: string =
  "https://ahmerdock.com/apps-privacy/pay-slice";
export const SHARE_MESSAGE =
  "I use Pay Slice to split my income into budget categories. It's free and simple:";

export const HELP_ROWS = [
  {
    key: "feedback",
    label: "Send feedback",
    description: "Tell me what to improve",
    icon: Mail,
  },
  {
    key: "rate",
    label: "Rate Pay Slice",
    description: "It takes about 10 seconds",
    icon: Star,
  },
  {
    key: "share",
    label: "Share with a friend",
    description: "Spread the word",
    icon: Share2,
  },
] as const;

export const ONLINE_LINKS = [
  {
    label: "LinkedIn",
    description: "Connect with me",
    icon: LinkedinIcon,
    url: "https://linkedin.com/in/ahmerdock",
  },
  {
    label: "Website",
    description: "ahmerdock.com",
    icon: Globe,
    url: "https://ahmerdock.com",
  },
  {
    label: "GitHub",
    description: "See how the app is built",
    icon: GithubIcon,
    url: "https://github.com/ahmerdock/pay-slice",
  },
] as const;
