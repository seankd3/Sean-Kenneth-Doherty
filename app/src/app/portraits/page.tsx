import { portraitAlbums, portraitsPage } from '@/lib/content';
import { getFirstGalleryImage, getGalleryImages } from '@/lib/gallery-config';
import GalleryPage from '@/components/GalleryPage';

const albums = portraitAlbums.map((album) => {
  const images = getGalleryImages(album.galleryId);
  return {
    id: album.id,
    title: album.title,
    meta: 'category' in album ? album.category : undefined,
    images,
    coverImage: getFirstGalleryImage(album.coverGalleryId) ?? images[0],
  };
});

export default function PortraitsPage() {
  return (
    <GalleryPage
      title={portraitsPage.title}
      heroPhoto={getFirstGalleryImage('portraits/hillary-astrid')}
      heroAlt="Portrait photography by Sean Kenneth Doherty"
      albums={albums}
      cta={portraitsPage.cta}
    />
  );
}
