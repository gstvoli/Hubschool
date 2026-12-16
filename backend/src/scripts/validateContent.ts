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
        exercisesCount: totals.exercisesCount,
        projectsCount: totals.projectsCount,
        tracks: store.getTracksSorted().map((t) => ({
          slug: t.slug,
          category: t.category,
          modulesCount: t.modules.length,
          lessonsCount: t.modules.reduce((acc, m) => acc + m.lessons.length, 0),
          exercisesCount: t.modules.reduce(
            (acc, m) => acc + m.lessons.reduce((lAcc, l) => lAcc + l.exercises.length, 0),
            0
          ),
          projectsCount: t.projects.length,
        })),
      },
      null,
      2
    )
  );
}

main();
