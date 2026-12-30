import React from "react";
import type { GetStaticProps, InferGetStaticPropsType } from "next";
import { PageLayout } from "src/components";
import Link from "next/link";
import clsx from "clsx";
import Image from "next/image";
import {
  type GalleryPhoto,
  listCollectionIds,
  listPhotos,
  pickCover,
  toCollectionName,
  toPhoto,
} from "src/lib/imagekit";

export type Collection = {
  id: string;
  displayName: string;
  cover: GalleryPhoto;
};

export const getStaticProps: GetStaticProps<{
  collections: Collection[];
}> = async () => {
  const collections = await Promise.all(
    (await listCollectionIds()).map(async (id) => {
      const cover = pickCover(await listPhotos(`collections/${id}`));
      return {
        id,
        displayName: toCollectionName(id),
        cover: await toPhoto(cover),
      };
    }),
  );

  return {
    props: { collections },
    revalidate: 60 * 5,
  };
};

const styles = {
  container: clsx("w-full", "grow"),
  grid: clsx("grid", "grid-cols-1", "gap-4", "md:grid-cols-2", "xl:gap-16"),
  gridItem: clsx("flex", "flex-col", "items-start"),
  collectionLink: clsx(
    "group",
    "block",
    "w-full",
    "overflow-hidden",
    "transition-transform",
    "duration-150",
    "active:scale-[0.97]",
  ),
  collectionCoverContainer: clsx("w-full", "overflow-hidden"),
  collectionCoverImage: clsx(
    "aspect-[3/2]",
    "w-full",
    "object-cover",
    "group-hover:scale-105",
    "transition-transform",
  ),
  collectionTitle: clsx("font-display", "text-xl", "font-light", "py-4"),
};

const PhotographyCollectionsPage: React.FC<
  InferGetStaticPropsType<typeof getStaticProps>
> = ({ collections }) => (
  <PageLayout
    title="Photography · Lorenzo Cestaro"
    description="Photo collections from my travels, mostly landscape and film."
  >
    <div className={styles.container}>
      <div className={styles.grid}>
        {collections.map((collection) => (
          <div key={collection.id} className={styles.gridItem}>
            <Link
              href={`/photography/${collection.id}`}
              className={styles.collectionLink}
            >
              <div className={styles.collectionCoverContainer}>
                <Image
                  className={styles.collectionCoverImage}
                  alt={collection.cover.title ?? collection.displayName}
                  height={collection.cover.height}
                  placeholder={collection.cover.placeholder ?? "empty"}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  src={collection.cover.src}
                  title={collection.cover.title}
                  width={collection.cover.width}
                />
              </div>
              <h2 className={styles.collectionTitle}>
                {collection.displayName}
              </h2>
            </Link>
          </div>
        ))}
      </div>
    </div>
  </PageLayout>
);

export default PhotographyCollectionsPage;
