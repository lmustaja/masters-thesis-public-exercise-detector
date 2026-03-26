## Hours by category
Bar chart:
```tracker
searchType: dvField
searchTarget: RES, DCS, PLN, COD, WRI, EVA, OTH
folder: diary/
fitPanelWidth: true
aspectRatio: 2:1
bar:
    yAxisLabel: "Hours"
    yMin: 0
    barColor: '#077639, #068694, #14b273, #0080ff, #49306B, #7d1a45, #39393A'
```
Pie chart of the Time logged in by categories
```tracker
searchType: dvField
searchTarget: RES[0], DCS[0], PLN[0], COD[0], WRI[0], EVA[0]
folder: diary
fitPanelWidth: true
aspectRatio: 2:1
datasetName: RES, DCS, PLN, COD, WRI, EVA
separator: comma
pie:
  title: Time Distribution
  data: '{{sum(dataset(0))}}, {{sum(dataset(1))}}, {{sum(dataset(2))}}, {{sum(dataset(3))}}, {{sum(dataset(4))}}, {{sum(dataset(5))}}'
  dataColor: '#077639, #068694, #14b273, #0080ff, #49306B, #7d1a45'
  label: Research, Data collection, Planning, Coding, Writing, Evaluation
```


