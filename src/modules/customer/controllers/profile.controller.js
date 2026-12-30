
import { sendResponse } from "../../../utils/apiResponse.js";
import uploadToCloudinary from "../../../utils/uploadToCloudinary.js";

const uploadProfileImageController = async (req, res) => {
  try {
    if (!req.file) {
      return sendResponse(res, 400, false, "Please select an image.");
    }

    const imageResult = await uploadToCloudinary(
      req.file.buffer,
      "smart-waste/profiles"
    );

    return sendResponse(
      res,
      200,
      true,
      "Image uploaded successfully",
      { image: imageResult.secure_url }
    );
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
};

export { uploadProfileImageController };
