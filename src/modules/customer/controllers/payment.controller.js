
import {
  createCheckoutSession,
  getMyPayments,
  getPaymentStatus,
} from "../services/payment.service.js";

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
    return sendResponse(res, 400, false, error.message);
  }
};

const getMyPaymentsController = async (req, res) => {
  try {
    const result = await getMyPayments(req.user);

    return sendResponse(
      res,
      200,
      true,
      "Payment history fetched successfully!",
      result
    );
  } catch (error) {
    return sendResponse(res, 400, false, error.message);
  }
};

const getPaymentStatusController = async (req, res) => {
  try {
    const result = await getPaymentStatus(
      req.user,
      req.params.sessionId
    );

    return sendResponse(
      res,
      200,
      true,
      "Payment status fetched successfully!",
      result
    );
  } catch (error) {
    return sendResponse(res, 400, false, error.message);
  }
};

export {
  createCheckoutSessionController,
  getMyPaymentsController,
  getPaymentStatusController,
};
