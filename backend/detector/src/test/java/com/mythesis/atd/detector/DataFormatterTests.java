package com.mythesis.atd.detector;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

import com.mythesis.atd.detector.dataformatting.ActivityV4DTO;
import com.mythesis.atd.detector.dataformatting.ContinuousHeartrateDTO;
import com.mythesis.atd.detector.dataformatting.DataFormatter;
import com.mythesis.atd.detector.dataformatting.ActivityV4DTO.ActivitiesPerDevice;
import com.mythesis.atd.detector.dataformatting.ActivityV4DTO.AllActivitySamples;
import com.mythesis.atd.detector.dataformatting.ActivityV4DTO.MetSamples;
import com.mythesis.atd.detector.dataformatting.ContinuousHeartrateDTO.HeartRateSample;

@SpringBootTest
class DataFormatterTests {

	@Test
	void formats_v4ActivityMets_to_minuteIntervalFloatArray() {
		// Arrange
		List<ActivityV4DTO.ActivityDay> adays = new ArrayList<>();
		ActivityV4DTO.ActivityDay aday1 = new ActivityV4DTO.ActivityDay();
		aday1.setDate(LocalDate.parse("2026-08-08"));
		ActivitiesPerDevice activitiesPerDevice = new ActivitiesPerDevice();
		AllActivitySamples activitySamples = new AllActivitySamples();
		MetSamples metSamples = new MetSamples();
		List<Float> metsFloatList = new ArrayList<>();
		metsFloatList.add(Float.valueOf(0.125f));
		metsFloatList.add(Float.valueOf(0.250f));
		metsFloatList.add(Float.valueOf(0.750f));
		metsFloatList.add(Float.valueOf(0.875f));
		metsFloatList.add(Float.valueOf(0.750f));
		metsFloatList.add(Float.valueOf(0.250f));
		metsFloatList.add(Float.valueOf(0.0f));
		metsFloatList.add(Float.valueOf(0.0f));
		metSamples.setMets(metsFloatList);
		metSamples.setInterval(30000);
		metSamples.setStartTime("00:00:00");
		activitySamples.setMetSamples(metSamples);
		List<AllActivitySamples> allActivitySamples = new ArrayList<>();
		allActivitySamples.add(activitySamples);
		activitiesPerDevice.setActivitySamples(allActivitySamples);
		List<ActivitiesPerDevice> allActPerDevice = new ArrayList<>();
		allActPerDevice.add(activitiesPerDevice);
		aday1.setActivitiesPerDevice(allActPerDevice);
		adays.add(aday1);
		ActivityV4DTO v4_activity = new ActivityV4DTO();
		v4_activity.setActivityDays(adays);
		// Act
		float[] resultArray = DataFormatter.pickMetsToMinuteIntervalFloats(v4_activity);
		// Assert
		assertEquals(60 * 24, resultArray.length);
		assertEquals(0.125f, resultArray[0]);
		// assertEquals(0.250f, resultArray[1]);
		assertEquals(0.750f, resultArray[1]);
		// assertEquals(0.875f, resultArray[3]);
		assertEquals(0.750f, resultArray[2]);
		// assertEquals(0.250f, resultArray[5]);
		assertEquals(0.0f, resultArray[3]);
		// assertEquals(0.0f, resultArray[7]);
	}

	@Test
	void formats_v3ContinuousHeartrate_to_minuteIntervalFloatArray() {
		// Arrange
		ContinuousHeartrateDTO contHeartrate = new ContinuousHeartrateDTO();
		contHeartrate.setDate(LocalDate.parse("2026-08-08"));
		List<HeartRateSample> heartrateSamples = new ArrayList<>();
		heartrateSamples.add(hrSampleOf(72, "00:02:20"));
		heartrateSamples.add(hrSampleOf(70, "00:07:19"));
		heartrateSamples.add(hrSampleOf(71, "00:12:20"));
		heartrateSamples.add(hrSampleOf(70, "00:17:20"));
		heartrateSamples.add(hrSampleOf(69, "00:22:21"));
		heartrateSamples.add(hrSampleOf(71, "00:27:22"));
		// some time between
		heartrateSamples.add(hrSampleOf(60, "11:02:20"));
		heartrateSamples.add(hrSampleOf(70, "11:02:33"));
		heartrateSamples.add(hrSampleOf(80, "11:02:45"));
		heartrateSamples.add(hrSampleOf(90, "11:02:59"));
		heartrateSamples.add(hrSampleOf(99, "11:03:01"));
		contHeartrate.setHeart_rate_samples(heartrateSamples);
		// Act
		float[] hrsFloatArray = DataFormatter.pickHrsToMinuteIntervalFloats(contHeartrate);

		// Assert
		assertEquals(60 * 24, hrsFloatArray.length);
		// asserting starts correctly
		assertEquals(72, hrsFloatArray[0]); // 00:00
		assertEquals(72, hrsFloatArray[1]); // 00:01
		assertEquals(72, hrsFloatArray[2]); // 00:02
		assertEquals(72, hrsFloatArray[3]); // 00:03
		// asserting ends correctly
		assertEquals(99, hrsFloatArray[60 * 24 - 3]);// 23:57
		assertEquals(99, hrsFloatArray[60 * 24 - 2]);// 23:58
		assertEquals(99, hrsFloatArray[60 * 24 - 1]);// 23:59

		// asserting transients
		assertEquals(72, hrsFloatArray[7 - 1]);
		assertEquals(70, hrsFloatArray[7]); // 00:07
		assertEquals(70, hrsFloatArray[7 + 1]);
		assertEquals(71, hrsFloatArray[12]);
		assertEquals(71, hrsFloatArray[12 + 1]);
		assertEquals(71, hrsFloatArray[12 + 2]);

		assertEquals(71, hrsFloatArray[16]);
		assertEquals(70, hrsFloatArray[17]);
		assertEquals(70, hrsFloatArray[18]);

		assertEquals(70, hrsFloatArray[21]);
		assertEquals(69, hrsFloatArray[22]);
		assertEquals(69, hrsFloatArray[23]);
	}

	private static HeartRateSample hrSampleOf(Integer hrValue, String timeString) {
		HeartRateSample hrSample = new HeartRateSample(hrValue, LocalTime.parse(timeString));
		return hrSample;
	}

}
