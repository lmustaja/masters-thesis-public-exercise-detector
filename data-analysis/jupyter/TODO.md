

## TODO (jupyter-notebooks / data-analysis):
- [X] Automatic scoring (in SAM-evaluation)
- [X] Automatic training (give available training data - picks x amount, evaluate against all -> use auto-scoring -> to file?)
- [X] Find good exercise and non-exercise days for extra training data, but also for evals
- [X] 1.2x Model - normalization vs non-normalized inputs.
  - [X] set good amount of training days, and separate evaluation days. 
  - [.] A and B groups - train with A, eval with B and another set with other way around.
  - [ ] build better - fair automatic evaluation and scoring with new data
  - [X] with same sets - comparing non-normalized and normalized inputs
    - [ ] Run evals with also the new automated scoring!
  - [ ] 1D-conv - with same sets - compare 1D-convol. model against MLP
  - [ ] RNN - same sets - compare against MLP + 1D-conv



- [ ] 1.3 Model -> some extra inputs to make start/end detection better?
   - Alternative1: previous output as input - serves as "exercise ongoing or not" detector (see if RNN already covers this.)
   - Alternative2: Time_of_day as 1.0-0.0 value and End_of_day as 0.0-1.0 value 