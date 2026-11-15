import JsonInputArea from "./JsonInputArea";
import ChartFromData, { type DataSets } from "./ChartFromJson";
import React from "react";
import { ID_PREDICTOR_OUTPUT } from "./ApiPredictorInput";
import { dayMinuteToHHmmString } from "../helpers/dayMinuteToHHmmString";
import { ViteButton } from "../components/ViteButton";
import { Divider } from "../components/Divider";
import ExerciseDetectorSummary from "./ExercisesDetectionSummary";
// import type { Chart } from "chart.js";

export type CombinedJsonAreaAndChartProps = {
  label?: string;
};

export type BarLabelsAndValues = {
  labels: Array<string>;
  values: Array<number>;
};

export default function CombinedJsonAreaAndChart({
  label = "Predictor API results (probabilities):",
}: CombinedJsonAreaAndChartProps) {
  const [barLabelsAndValues, setBarLabelsAndValues] =
    React.useState<BarLabelsAndValues>({
      labels: ["label1", "label2", "label3"],
      values: [1, 2, 3],
    });
  const [detectLimit, setDetectLimit] = React.useState<number>(0.4);

  const onJsonSubmitted = React.useCallback(
    // updating chart
    (areaText) => {
      try {
        const parsedJson = JSON.parse(areaText);
        if (parsedJson?.probabilities) {
          const values: Array<number> = parsedJson["probabilities"];
          const labels: Array<string> = values.map(
            (_val, i) => `${dayMinuteToHHmmString(i, +15, true)}`,
          );
          setBarLabelsAndValues({
            labels,
            values,
          });
        }
      } catch (error) {
        console.error("ERROR: invalid json syntax!", error);
      }
    },
    [setBarLabelsAndValues],
  );

  // formatting chart dataset
  const datasets: DataSets = {
    labels: barLabelsAndValues.labels,
    datasets: [
      {
        label: "prediction values",
        data: barLabelsAndValues.values,
        backgroundColor: "#286fb6",
      },
      {
        label: `Detection by given limit ( ${detectLimit.toFixed(2)} )`,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        data: barLabelsAndValues.values.map((val, _i) => {
          // console.log("detectLimit and val = " + [detectLimit, val]);
          return val > detectLimit ? detectLimit : 0.0;
        }),
        backgroundColor: "#f86fb6",
      },
    ],
  };

  return (
    <div className="input-area-and-chart column">
      <div className="json-input-container">
        <JsonInputArea
          jsonId={ID_PREDICTOR_OUTPUT}
          label={label}
          onJsonSubmit={onJsonSubmitted}
          submitButtonText="Update chart"
        />
      </div>
      <p>Change detection limit</p>
      <div className="row full-width centered-children">
        <ViteButton
          text="Decrease"
          classNameOverride="small-button"
          onClick={() => setDetectLimit((val) => val - 0.05)}
        />
        <div className="hordivider"></div>
        <ViteButton
          text="Increase"
          classNameOverride="small-button"
          onClick={() => setDetectLimit((val) => val + 0.05)}
        />
      </div>
      <div className="chart-container-big full-width">
        <ChartFromData title="Probabilities chart" datasets={datasets} />
      </div>

      <div>
        <Divider />
        <h3>Detected potential exercises:</h3>
        <ExerciseDetectorSummary
          datasets={datasets}
          detectLimit={detectLimit}
        />
      </div>
    </div>
  );
}
