
import { createCheckoutSession } from "../services/payment.service.js";
import { sendResponse } from "../../../utils/apiResponse.js";

const createCheckoutSessionController = async (req, res) => {
  try {
    const result = await createCheckoutSession(req.user, req.params.id);

    return sendResponse(
      res,
      200,
      true,
      "Checkout session created successfully!",
      result
    );
  } catch (error) {
    return sendResponse(
      res,
      400,
      false,
      error.message
    );
  }
};

export { createCheckoutSessionController };
