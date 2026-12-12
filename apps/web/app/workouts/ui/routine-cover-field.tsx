import { UploadOutlined } from "@ant-design/icons";
import { Button, Upload } from "antd";

type RoutineCoverFieldProps = {
  coverUrl?: string | null;
  file: File | null;
  onChange: (file: File | null) => void;
};

export function RoutineCoverField({ coverUrl, file, onChange }: RoutineCoverFieldProps) {
  const preview = file ? URL.createObjectURL(file) : coverUrl;

  return (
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
          onChange(next);
          return false;
        }}
      >
        <Button icon={<UploadOutlined />}>Upload cover</Button>
      </Upload>
    </div>
  );
}
