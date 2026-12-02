import { GalleryRoom } from "@/components/gallery-room/gallery-room";
import PictureRailGalleryDemo from "@/components/picture-rail-gallery-demo";

export default function Home() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center">
      <GalleryRoom>
        <PictureRailGalleryDemo />
      </GalleryRoom>
    </main>
  );
}
