
export async function compressProfileImage(file) {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select a valid image.");
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Original image must be smaller than 10 MB.");
  }

  const bitmap = await createImageBitmap(file);

  // Center-crop into a 1:1 square.
  const side = Math.min(bitmap.width, bitmap.height);
  const sx = (bitmap.width - side) / 2;
  const sy = (bitmap.height - side) / 2;

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  let dimension = 1024;
  let quality = 0.85;
  let blob = null;

  while (dimension >= 256) {
    canvas.width = dimension;
    canvas.height = dimension;

    ctx.clearRect(0, 0, dimension, dimension);

    ctx.drawImage(
      bitmap,
      sx,
      sy,
      side,
      side,
      0,
      0,
      dimension,
      dimension
    );

    quality = 0.85;

    while (quality >= 0.4) {
      blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality)
      );

      if (blob && blob.size <= 490 * 1024) {
        bitmap.close();

        return new File([blob], "profile-photo.jpg", {
          type: "image/jpeg",
        });
      }

      quality -= 0.1;
    }

    dimension = Math.floor(dimension * 0.8);
  }

  bitmap.close();
  throw new Error("Could not compress image below 500 KB.");
}
