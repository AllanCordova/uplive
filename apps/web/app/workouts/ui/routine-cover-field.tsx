import { UploadOutlined } from "@ant-design/icons";
import { Button, Typography, Upload } from "antd";
import { coverFileError } from "./cover-file";

type RoutineCoverFieldProps = {
  coverUrl?: string | null;
  file: File | null;
  error?: string;
  onChange: (file: File | null) => void;
  onError: (message: string | undefined) => void;
};

export function RoutineCoverField({
  coverUrl,
  file,
  error,
  onChange,
  onError,
}: RoutineCoverFieldProps) {
  const preview = file ? URL.createObjectURL(file) : coverUrl;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        {preview ? (
          <img src={preview} alt="" className="h-16 w-16 rounded-lg object-cover" />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-[#fafafa] text-xs text-black/45">
            No cover
          </div>
        )}
        <Upload
          accept="image/png,image/jpeg,image/webp"
          maxCount={1}
          showUploadList={false}
          beforeUpload={(next) => {
            const problem = coverFileError(next);
            if (problem) {
              onChange(null);
              onError(problem);
              return false;
            }
            onError(undefined);
            onChange(next);
            return false;
          }}
        >
          <Button icon={<UploadOutlined />}>Upload cover</Button>
        </Upload>
      </div>
      {error ? <Typography.Text type="danger">{error}</Typography.Text> : null}
    </div>
  );
}
