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

  @Data
  public static class ActivityDays {
    private LocalDate date;
    private List<ActivitiesPerDevice> activitiesPerDevice;
  }

  @Data
  public static class ActivitiesPerDevice {
    private DeviceReference deviceReference;
    private List<AllActivitySamples> activitySamples;
  }

  @Data
  public static class DeviceReference {
    private String deviceId;
  }

  @Data
  public static class AllActivitySamples {
    private List<SportInfo> sportInfos;
    private List<ActivityInfo> activityInfos;
    private List<InactivityInfo> inactivityInfos;
    private StepSamples stepSamples;
    private MetSamples metSamples;
  }

  @Data
  public static class SportInfo {
    private Integer factor;
    private String time;
  }

  @Data
  public static class ActivityInfo {
    private ActivityClass activityClass;
    private String time;
    private Integer factor;
  }

  public static enum ActivityClass {
    ACTIVITY_CLASS_NON_WEAR, ACTIVITY_CLASS_SLEEP, ACTIVITY_CLASS_LIGHT, ACTIVITY_CLASS_SEDENTARY,
    ACTIVITY_CLASS_CONTINUOUS_MODERATE, ACTIVITY_CLASS_CONTINUOUS_VIGOROUS
  }

  @Data
  public static class InactivityInfo {
    private String time;
  }

  @Data
  public static class StepSamples {
    private String startTime;
    private Integer interval;
    private List<Integer> steps;
  }

  @Data
  public static class MetSamples {
    private String startTime;
    private Integer interval;
    private List<Float> mets;
  }
}
