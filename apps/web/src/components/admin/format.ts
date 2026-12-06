// Dates in the panel: Phnom Penh time, day month year and hour (staff compare times often)
const dateTime = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Phnom_Penh",
});

export const when = (iso: string | Date | null | undefined) => (iso ? dateTime.format(new Date(iso)) : "");

export const REASON_LABEL: Record<string, string> = {
  asks_for_money: "Asks for money",
  fake_photo: "Fake photo",
  not_a_pet_post: "Not a pet post",
  other: "Other",
};

export const ACTION_LABEL: Record<string, string> = {
  hide_post: "Hid post",
  restore_post: "Restored post",
  dismiss_reports: "Dismissed reports",
  ban_user: "Banned user",
  unban_user: "Unbanned user",
  show_phone: "Showed phone",
  save_landmark: "Saved landmark",
};
