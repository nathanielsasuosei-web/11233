import Reveal from '@/components/Reveal';
import VideoCard from '@/components/VideoCard';
import { listVideos } from '@/lib/queries';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Videos — KEE PRINCE BEATZ',
  description: 'Studio sessions, beat breakdowns and live sets.',
};

export default function VideosPage() {
  const videos = listVideos(24);

  return (
    <div className="container-x py-14 sm:py-20">
      {videos.length === 0 ? (
        <div className="card grid place-items-center px-6 py-20 text-center">
          <div className="mb-4 text-4xl">🎬</div>
          <h3 className="display text-xl text-white">No videos yet</h3>
          <p className="mt-2 max-w-sm text-sm text-white/45">
            The producer has not uploaded any videos. Check back soon.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 min-[480px]:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {videos.map((v, i) => (
            <Reveal key={v.id} delay={Math.min(i * 70, 400)}>
              <VideoCard video={v} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
