"""Heuristic 30-day adoption probabilities for Malaysian pet listings."""

import numpy as np
import pandas as pd


def chance(df):
    """Return a probability Series aligned with df.index.

    The baseline and adjustments are judgment calls. Without local adoption
    outcomes, these estimates cannot guarantee equal expected points.
    """

    def numeric(column):
        return pd.to_numeric(df[column], errors="coerce").astype(float)

    pet_type = numeric("Type")
    age = numeric("Age").where(lambda values: values >= 0).fillna(12)
    size = numeric("MaturitySize")
    quantity = numeric("Quantity").clip(1, 5).fillna(1)
    fee = numeric("Fee").clip(0, 1000).fillna(0)
    photos = numeric("PhotoAmt").clip(0, 5).fillna(1)
    description = numeric("len").clip(0, 500).fillna(100)

    # Start at 35% for a healthy one-year-old listed individually for free,
    # with one photo and a 100-letter description.
    log_odds = np.log(0.35 / 0.65)
    log_odds -= 0.45 * np.log((age.clip(2, 180) + 3) / 15)
    log_odds -= 0.15 * (size.sub(2).where(
        pet_type.eq(1) & size.between(1, 4), 0
    ))
    log_odds += numeric("Health").map({2: -0.35, 3: -0.75}).fillna(0)

    # Quantity and group gender can both indicate a group listing.
    group_size = quantity.where(~(quantity.eq(1) & numeric("Gender").eq(3)), 2)
    log_odds -= 0.30 * np.log(group_size)
    log_odds -= 0.20 * np.log1p(fee / 50)

    log_odds += 0.14 * np.log((photos + 1) / 2)
    log_odds += 0.06 * numeric("VideoAmt").gt(0)
    log_odds += 0.08 * np.log((description + 50) / 150)
    log_odds += 0.10 * numeric("Vaccinated").eq(1)
    log_odds += 0.06 * numeric("Dewormed").eq(1)
    log_odds += 0.10 * numeric("Sterilized").eq(1)

    probability = 1 / (1 + np.exp(-log_odds))
    return probability.rename("chance")
