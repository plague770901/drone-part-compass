import { describe, expect, it } from "vitest";
import { alertLevel, dLabel, todayKST } from "@/lib/task-deadline";

describe("마감 알림", () => {
  it("마감일이 지나고 완료되지 않으면 기한 초과", () => expect(alertLevel("2026-11-24", "2026-11-25", "진행")).toBe("기한 초과"));
  it("완료된 업무는 기한이 지나도 완료", () => expect(alertLevel("2026-11-20", "2026-11-25", "완료")).toBe("완료"));
  it("3일 이내는 임박, 4일부터 여유", () => {
    expect(alertLevel("2026-11-28", "2026-11-25", "대기")).toBe("임박");
    expect(alertLevel("2026-11-29", "2026-11-25", "대기")).toBe("여유");
  });
  it("D-day 표기", () => {
    expect(dLabel("2026-11-25", "2026-11-25")).toBe("D-Day");
    expect(dLabel("2026-11-30", "2026-11-25")).toBe("D-5");
    expect(dLabel("2026-11-23", "2026-11-25")).toBe("D+2");
  });
  it("한국 시간 기준 날짜", () => expect(todayKST(new Date("2026-11-25T16:00:00Z"))).toBe("2026-11-26"));
});

import { nextWeeklyRun } from "@/lib/task-deadline";
describe("주간 자동 요약 다음 실행", () => {
  it("수요일이면 다음 월요일 오전 9시(KST)", () => expect(nextWeeklyRun(new Date("2026-11-25T07:00:00Z")).toISOString()).toBe("2026-11-30T00:00:00.000Z"));
  it("월요일 오전 9시 직후면 그다음 주 월요일", () => expect(nextWeeklyRun(new Date("2026-11-30T00:00:01Z")).toISOString()).toBe("2026-12-07T00:00:00.000Z"));
});
