package com.mythesis.atd.detector.dataformatting;

import java.time.LocalDate;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@SuppressWarnings("unused") // used in requestBody input parameters runtime
public class ActivityV4DTO {

  private List<ActivityDays> activityDays;

  private static class ActivityDays {

    private LocalDate date;
    private ActivitiesPerDevice activitiesPerDevice;
  }

  private static class ActivitiesPerDevice {
    private DeviceReference deviceReference;
    private List<AllActivitySamples> activitySamples;
  }

  private static class DeviceReference {
    private String deviceId;
  }

  private static class AllActivitySamples {
    private List<SportInfo> sportInfos;
    private List<ActivityInfo> activityInfos;
    private List<InactivityInfo> inactivityInfos;
    private List<StepSamples> stepSamples;
  }

  private static class SportInfo {
    private Integer factor;
    private String time;
  }

  private static class ActivityInfo {
    private ActivityClass activityClass;
    private String time;
    private Integer factor;
  }

  private static enum ActivityClass {
    ACTIVITY_CLASS_NON_WEAR, ACTIVITY_CLASS_SLEEP, ACTIVITY_CLASS_LIGHT, ACTIVITY_CLASS_SEDENTARY,
    ACTIVITY_CLASS_CONTINUOUS_MODERATE, ACTIVITY_CLASS_CONTINUOUS_VIGOROUS
  }

  private static class InactivityInfo {
    private String time;
  }

  private static class StepSamples {
    private String startTime;
    private Integer interval;
    private List<Integer> steps;
  }

  private static class MetSamples {
    private String startTime;
    private Integer interval;
    private List<Float> mets;
  }
}
