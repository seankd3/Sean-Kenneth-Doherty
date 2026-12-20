import { landscapeAlbums, landscapesPage } from '@/lib/content';
import { getFirstGalleryImage, getGalleryImages } from '@/lib/gallery-config';
import GalleryPage from '@/components/GalleryPage';

const albums = landscapeAlbums.map((album) => ({
  id: album.id,
  title: album.title,
  meta: album.location,
  images: getGalleryImages(album.galleryId),
  coverImage: getFirstGalleryImage(album.galleryId),
}));

export default function LandscapesPage() {
  return (
    <GalleryPage
      title={landscapesPage.title}
      heroPhoto={getFirstGalleryImage('landscapes-american-landscapes') ?? albums[0]?.coverImage}
      heroAlt="Landscape photography by Sean Kenneth Doherty"
      albums={albums}
      cta={landscapesPage.cta}
    />
  );
}
