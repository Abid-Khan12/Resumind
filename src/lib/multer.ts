import multer from "multer";

import { MAX_RESUME_SIZE } from "@/models/resume.model.js";

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_RESUME_SIZE,
    files: 1,
    fields: 5,
  },
});

export default upload;
