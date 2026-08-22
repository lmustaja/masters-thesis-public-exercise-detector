import JsonInputArea from "./JsonInputArea";
import React from "react";

export type HrAndMetsRaw = {
  hrs: Array<number>;
  mets: Array<number>;
};

export type ContinuousHeartrateJson = object;
export type V4ActivityJson = object;

const parseJson = (areaText) => {
  try {
    const parsedJson = JSON.parse(areaText);
    return parsedJson;
  } catch (error) {
    console.error("ERROR: invalid json syntax!", error);
  }
};

export type JsonFetchAreaProps = {
  fetchUrl: string;
  jsonId: string;
  label?: string;
  onSuccessResponse?: (resp: Response) => void;
};

export default function JsonFetchArea({
  fetchUrl,
  jsonId,
  label = "Input v3 continuous-heartrate json here:",
  onSuccessResponse,
}: JsonFetchAreaProps) {
  const [statusText, setStatusText] = React.useState<string>();
  const [statusClass, setStatusClass] = React.useState<string>();
  const onJsonSubmitted = React.useCallback(
    (areaText) => {
      const json = parseJson(areaText);
      const url = fetchUrl;
      const requestInfo: RequestInit = {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        // body: json,
        body: JSON.stringify(json),
      };
      setStatusText("Loading...");
      setStatusClass("");
      fetch(url, requestInfo).then(
        (resp: Response) => {
          const respStatus = resp.status;
          if (resp.ok) {
            console.log(
              "REQUEST SUCCESSFUL! resp: ",
              JSON.stringify(resp.statusText),
            );
            setStatusClass("success");
            onSuccessResponse?.(resp);
          } else {
            console.warn("REQUEST was not successful! status: ", status);
            setStatusClass("warning");
          }
          setStatusText(`${respStatus} - ${resp.statusText}`);
        },
        (reason) => {
          console.error("REQUEST ERROR: ", reason);
          setStatusClass("error");
          setStatusText(`ERROR: (reason: ${reason})`);
        },
      );
    },
    [fetchUrl, onSuccessResponse],
  );

  return (
    <div className="json-input-container conthr-json">
      <JsonInputArea
        label={label}
        jsonId={jsonId}
        statusText={statusText}
        extraStatusClassNames={statusClass}
        beforeButtonNode={
          <label className="fetch-url-label">{`fetchUrl: ${fetchUrl}`}</label>
        }
        onJsonSubmit={onJsonSubmitted}
      />
    </div>
  );
}
