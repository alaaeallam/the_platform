import { requireSelfOrAdmin } from "@/utils/apiAuth";
// import { NextResponse } from "next/server";

// import dbConnect from "@/utils/dbConnect";

// import Order from "@/models/Order";

// import "@/models/Product";

// import "@/models/ProductVariant";

// import "@/models/Media";

// export async function GET(req, { params }) {
//   try {
//     await dbConnect();

//     const { userId } = await params;

//     const orders = await Order.find({
//       user: userId,
//     })
//       .populate({
//         path: "items.product",

//         populate: {
//           path: "media",
//         },
//       })
//       .populate({
//         path: "items.variant",

//         populate: {
//           path: "media",
//         },
//       })
//       .sort({
//         createdAt: -1,
//       })
//       .lean();

//     return NextResponse.json({
//       success: true,

//       orders,
//     });
//   } catch (error) {
//     console.log(error);

//     return NextResponse.json(
//       {
//         success: false,
//       },

//       { status: 500 },
//     );
//   }
// }



import { NextResponse } from "next/server";

import dbConnect from "@/utils/dbConnect";

import Order from "@/models/Order";

import "@/models/Product";

import "@/models/ProductVariant";

import "@/models/Media";

export async function GET(
  req,
  { params }
) {
  try {
    await dbConnect();

    const { userId } =
      await params;
    // Only the customer themself (or an admin) may read this.
    const auth = await requireSelfOrAdmin(userId);
    if (auth.response) return auth.response;

    // 🔥 FETCH ORDERS
    const orders =
      await Order.find({
        user: userId,
      })
        .populate({
          path: "items.product",

          populate: {
            path: "media",
          },
        })
        .populate({
          path: "items.variant",

          populate: {
            path: "media",
          },
        })
        .sort({
          createdAt: -1,
        })
        .lean();

    return NextResponse.json({
      success: true,

      orders,
    });
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        success: false,
      },

      { status: 500 }
    );
  }
}