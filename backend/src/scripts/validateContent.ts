import { loadConfig } from '../config/env.js';
import { ContentStore, loadTracksFromDirectory } from '../content/contentLoader.js';

function main(): void {
  const config = loadConfig();
  const tracks = loadTracksFromDirectory(config.contentDir);
  const store = new ContentStore(tracks);
  const totals = store.getTotals();

  console.log(
    JSON.stringify(
      {
        status: 'ok',
        tracksCount: totals.tracksCount,
        lessonsCount: totals.lessonsCount,
        tracks: store.getTracksSorted().map((t) => ({
          slug: t.slug,
          modulesCount: t.modules.length,
          lessonsCount: t.modules.reduce((acc, m) => acc + m.lessons.length, 0),
        })),
      },
      null,
      2
    )
  );
}

main();
