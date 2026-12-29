// Check the public package entry with the build, native and legacy CLI compilers.
import type { SeeUpload, UploadFileItem } from "see-u-ui";

type Upload = InstanceType<typeof SeeUpload>;
type Preview = Parameters<NonNullable<Upload["$slots"]["preview"]>>[0];
declare const upload: Upload;
declare const preview: Preview;

const files: UploadFileItem[] = upload.getFileList();
const item: UploadFileItem = preview.file;
const index: number = preview.index;
const original: File | undefined = item.file;

// @ts-expect-error The H5 file object is distinct from a temporary path.
upload.getFileList()[index].file = "photo.jpg";
// @ts-expect-error A preview slot must receive an upload item.
const invalid: Preview = { file: "photo.jpg", index: 0 };
