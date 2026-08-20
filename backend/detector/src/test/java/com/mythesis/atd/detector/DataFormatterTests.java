package com.mythesis.atd.detector;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.h2.store.Data;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

import com.mythesis.atd.detector.dataformatting.ActivityV4DTO;
import com.mythesis.atd.detector.dataformatting.DataFormatter;
import com.mythesis.atd.detector.dataformatting.ActivityV4DTO.ActivitiesPerDevice;
import com.mythesis.atd.detector.dataformatting.ActivityV4DTO.AllActivitySamples;
import com.mythesis.atd.detector.dataformatting.ActivityV4DTO.MetSamples;

@SpringBootTest
class DataFormatterTests {

	private final DataFormatter dataFormatter = new DataFormatter();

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

}
