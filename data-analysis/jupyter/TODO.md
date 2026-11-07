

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
  - [.] 1D-conv - with same sets - compare 1D-convol. model against MLP - spiked,seems reasonable
  - [X] RNN - same sets - compare against MLP + 1D-conv - spiked, was not better - lagging starts and ends, as well as overall worse even in overpred.
## FOR final push before finishing data-analysis section in thesis!
- [ ] Fix hr-bias calculation for sam-v1.3-notebook (improvements and conv1d included)
- [ ] Rememeber also to fix the scaler in RELOADING! to use same scaler!
- [ ] Create sam-v1.3-notebook
  - [ ] seeded training runs, same seed produces same output
  - [ ] save model arch + seed + trains + other info in model name (and output name!)
    ( example: LM_SAM_v1.3x_tanh_relu_123_trainset_loss7) - no scoring on name, because scoring is dependent on the evaluation set == different score - lets just score in different notebook. This is then only for training.
- [ ] another notebook for evaluating and scoring
  - [ ] Select which models to score - or score all new (no name in dataframe)
  - [ ] Saves scores to one dataframe, name - score - s_ver - ex - ovp - evalset
  - [ ] cell or new notebook for reading that dataframe and producing summary

These last todos should provide good coverage for finishing the thesis with high quality.
It has 2 clearly different architectures which can be discussed in the thesis, but keeps the scope reasonable (same notebook for both, conv1d and improved mlp).
Dataframe for scores makes checking easier and ranking by selected metric.
Scores (with model names) can be loaded to different notebook for producing visuals for thesis.
