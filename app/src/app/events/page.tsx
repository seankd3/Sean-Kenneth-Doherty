import { eventAlbums, eventsPage } from '@/lib/content';
import { getFirstGalleryImage, getFirstLandscapeGalleryImage, getGalleryImages } from '@/lib/gallery-config';
import GalleryPage from '@/components/GalleryPage';

const albums = eventAlbums.map((album) => ({
  id: album.id,
  title: album.title,
  meta: album.location,
  images: getGalleryImages(album.galleryId),
  coverImage: getFirstGalleryImage(album.galleryId),
}));

export default function EventsPage() {
  return (
    <GalleryPage
      title={eventsPage.title}
      heroPhoto={getFirstLandscapeGalleryImage('events/beach-house-concert') ?? getFirstGalleryImage('events/beach-house-concert')}
      heroAlt="Concert photography by Sean Kenneth Doherty"
      albums={albums}
      cta={eventsPage.cta}
    />
  );
}
