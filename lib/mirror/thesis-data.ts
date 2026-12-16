// The numbers behind the thesis charts. Every series names its source; the
// source list itself is in thesis.ts.

/** Orbital launch attempts per year, world. McDowell, planet4589.org tab1a (fetched 2026-12-08). */
export const LAUNCHES: [number, number][] = [
  [1957, 3], [1958, 28], [1959, 23], [1960, 38], [1961, 50], [1962, 81], [1963, 69], [1964, 100], [1965, 124], [1966, 132],
  [1967, 139], [1968, 128], [1969, 125], [1970, 124], [1971, 133], [1972, 113], [1973, 116], [1974, 113], [1975, 132], [1976, 131],
  [1977, 130], [1978, 128], [1979, 110], [1980, 108], [1981, 126], [1982, 129], [1983, 129], [1984, 129], [1985, 125], [1986, 110],
  [1987, 114], [1988, 121], [1989, 102], [1990, 121], [1991, 91], [1992, 97], [1993, 83], [1994, 93], [1995, 80], [1996, 77],
  [1997, 89], [1998, 82], [1999, 78], [2000, 85], [2001, 59], [2002, 65], [2003, 63], [2004, 54], [2005, 56], [2006, 66],
  [2007, 68], [2008, 69], [2009, 78], [2010, 74], [2011, 84], [2012, 78], [2013, 81], [2014, 92], [2015, 87], [2016, 85],
  [2017, 90], [2018, 114], [2019, 102], [2020, 114], [2021, 146], [2022, 186], [2023, 223], [2024, 262], [2025, 329],
];

/** Active satellites on 1 January. McDowell, planet4589.org stat001 (fetched 2026-12-08). */
export const ACTIVE: [number, number][] = [
  [2001, 781], [2002, 791], [2003, 825], [2004, 849], [2005, 869], [2006, 872], [2007, 890], [2008, 929], [2009, 966],
  [2010, 999], [2011, 1017], [2012, 1055], [2013, 1112], [2014, 1202], [2015, 1295], [2016, 1404], [2017, 1506],
  [2018, 1814], [2019, 2043], [2020, 2285], [2021, 3257], [2022, 4747], [2023, 6717], [2024, 8978], [2025, 10605], [2026, 14047],
];

/** Launches by launching state, 2015–2025. McDowell tab1a; Europe = Kourou + Vega + Isar (Kourou includes Soyuz to 2022). */
export const BY_STATE: { name: string; values: number[] }[] = [
  { name: "United States", values: [20, 22, 29, 31, 21, 37, 45, 78, 109, 144, 181] },
  { name: "China", values: [19, 22, 18, 39, 34, 39, 56, 64, 67, 68, 92] },
  { name: "Russia", values: [26, 17, 19, 17, 22, 12, 16, 21, 19, 17, 17] },
  { name: "Europe", values: [12, 11, 11, 11, 9, 10, 15, 6, 3, 3, 8] },
];
export const BY_STATE_YEARS = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];

/** Cost to low Earth orbit, US$ per kg in 2021 dollars. CSIS Aerospace Security Project via Our World in Data. */
export const COST: { name: string; year: number; usd: number; reusable?: boolean }[] = [
  { name: "Space Shuttle", year: 1981, usd: 65400 },
  { name: "Titan IV", year: 1989, usd: 30800 },
  { name: "Ariane 44", year: 1988, usd: 18300 },
  { name: "Soyuz", year: 1966, usd: 17900 },
  { name: "Ariane 5G", year: 1997, usd: 10200 },
  { name: "Atlas V", year: 2002, usd: 8100 },
  { name: "Saturn V", year: 1967, usd: 5400 },
  { name: "Falcon 9", year: 2010, usd: 2600, reusable: true },
  { name: "Falcon Heavy", year: 2018, usd: 1500, reusable: true },
];
