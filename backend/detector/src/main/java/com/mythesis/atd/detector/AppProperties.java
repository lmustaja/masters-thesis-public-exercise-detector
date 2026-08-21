// package com.mythesis.atd.detector;

// import org.springframework.beans.factory.annotation.Value;
// import org.springframework.boot.context.properties.ConfigurationProperties;
// import org.springframework.stereotype.Component;

// import jakarta.annotation.PostConstruct;

// @Component
// @ConfigurationProperties
// public class AppProperties {

// public static AppProperties INSTANCE;

// // (Sprint "static"-way) Spring calls this after the bean is fully populated
// @PostConstruct
// public void init() {
// INSTANCE = this;
// }

// public static AppProperties get() {
// if (INSTANCE == null) {
// throw new IllegalStateException("AppProperties not initialized yet");
// }
// return INSTANCE;
// }

// @Value("${spring.application.name}")
// private String applicationName;

// @Value("${MODEL_NAME}")
// private String modelName;

// public static String getApplicationName() {
// return get().applicationName;
// }

// public static String getModelNameString() {
// return get().modelName;
// }

// }
