# Entirely illustrative values for UI development. NOT real Premier League statistics.
TEAMS = [
    {"id":"ars","name":"Arsenal","short":"ARS"},
    {"id":"avl","name":"Aston Villa","short":"AVL"},
    {"id":"bou","name":"Bournemouth","short":"BOU"},
    {"id":"bre","name":"Brentford","short":"BRE"},
    {"id":"bha","name":"Brighton","short":"BHA"},
    {"id":"bur","name":"Burnley","short":"BUR"},
    {"id":"che","name":"Chelsea","short":"CHE"},
    {"id":"cry","name":"Crystal Palace","short":"CRY"},
    {"id":"eve","name":"Everton","short":"EVE"},
    {"id":"ful","name":"Fulham","short":"FUL"},
    {"id":"lee","name":"Leeds United","short":"LEE"},
    {"id":"liv","name":"Liverpool","short":"LIV"},
    {"id":"mci","name":"Manchester City","short":"MCI"},
    {"id":"mun","name":"Manchester United","short":"MUN"},
    {"id":"new","name":"Newcastle United","short":"NEW"},
    {"id":"nfo","name":"Nottingham Forest","short":"NFO"},
    {"id":"sun","name":"Sunderland","short":"SUN"},
    {"id":"tot","name":"Tottenham Hotspur","short":"TOT"},
    {"id":"whu","name":"West Ham United","short":"WHU"},
    {"id":"wol","name":"Wolverhampton Wanderers","short":"WOL"},
]
BASE = {
    "matches": 20, "wins": 12, "draws": 4, "losses": 4, "points": 40,
    "goals_for": 39, "goals_against": 21, "xg": 36.8, "xga": 22.4,
    "possession": 56.2, "shots_per_match": 14.1, "shots_on_target_per_match": 5.2,
    "passes_per_match": 510, "pass_accuracy": 85.4, "ppda": 10.8,
    "corners_per_match": 6.1, "clean_sheets": 7, "yellow_cards": 39,
    "red_cards": 1, "big_chances_created": 42, "big_chances_missed": 19,
}
TEAM_STATS = {t["id"]: {**BASE, "goals_for": BASE["goals_for"] + i % 7 - 3,
                        "goals_against": BASE["goals_against"] + i % 5 - 2,
                        "xg": round(BASE["xg"] + (i % 6) * 1.17, 1),
                        "possession": round(BASE["possession"] + (i % 8) * 1.3, 1)}
              for i, t in enumerate(TEAMS)}
