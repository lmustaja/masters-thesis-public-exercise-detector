import JsonInputArea from "./JsonInputArea";
import ChartFromData, { type DataSets } from "./ChartFromJson";
import React from "react";
import { ID_PREDICTOR_OUTPUT } from "./ApiPredictorInput";
import { dayMinuteToHHmmString } from "../helpers/dayMinuteToHHmmString";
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

  const onJsonSubmitted = React.useCallback(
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
        label: "bar values",
        data: barLabelsAndValues.values,
        backgroundColor: "#286fb6",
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
      <div className="chart-container-big full-width">
        <ChartFromData title="Probabilities chart" datasets={datasets} />
      </div>
    </div>
  );
}
