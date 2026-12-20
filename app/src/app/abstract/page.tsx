import { abstractAlbums, abstractPage } from '@/lib/content';
import { getFirstGalleryImage, getGalleryImages } from '@/lib/gallery-config';
import GalleryPage from '@/components/GalleryPage';

const albums = abstractAlbums.map((album) => ({
  id: album.id,
  title: album.title,
  images: getGalleryImages(album.galleryId),
  coverImage: getFirstGalleryImage(album.galleryId),
}));

export default function AbstractPage() {
  return (
    <GalleryPage
      title={abstractPage.title}
      heroPhoto={albums.find((album) => album.images.length > 0)?.coverImage}
      heroAlt="Abstract photography by Sean Kenneth Doherty"
      albums={albums}
      cta={abstractPage.cta}
    />
  );
}
