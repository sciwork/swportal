import dayjs, { Dayjs } from "dayjs";

export class DayUtils {
  static readonly displayFormat = "YYYY/MM/DD";

  static taipeiDate(): string {
    return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Taipei" });
  }

  static from(dateString: string | Date): Dayjs {
    return dayjs(dateString);
  }

}
