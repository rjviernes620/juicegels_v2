import fs from "node:fs";
import path from "node:path";
import ExcelJS from "exceljs";

const SANITY_PROJECT_ID = "5co5ooqr";
const SANITY_DATASET = "production";
const SANITY_API_BASE = `https://${SANITY_PROJECT_ID}.api.sanity.io/v2021-10-21/data/query/${SANITY_DATASET}`;

const CATEGORY_VALUE = "Nail Care/Nail Art Decoration & Accessories";
const CATEGORY_ID = "852112";
const BRAND_VALUE = "JuiceGels (7723415462494750482)";
const BRAND_ID = "7723415462494750482";

const DEFAULT_SHAPES = ["Square", "Oval", "Stiletto", "Coffin", "Almond"];
const DEFAULT_LENGTHS = ["Short", "Medium", "Long"];

const PARCEL_WEIGHT_G = 50;
const PARCEL_LENGTH_CM = 20;
const PARCEL_WIDTH_CM = 15;
const PARCEL_HEIGHT_CM = 2;
const TOTAL_STOCK_PER_PRODUCT = 25;
const CONTAINS_BATTERIES = "None";

const FALLBACK_IMAGE_2 = "https://juicegels.com/images/Nail%202.jpeg";
const FALLBACK_IMAGE_3 = "https://juicegels.com/images/coin%202.jpeg";

const TEMPLATE_LOG_ID = "021798252973865fdbddc72000302040000000000000032a46a97";

const TEMPLATE_ROW_1 = [
  "category",
  "brand",
  "product_name",
  "product_description",
  "main_image",
  "image_2",
  "image_3",
  "image_4",
  "image_5",
  "image_6",
  "image_7",
  "image_8",
  "image_9",
  "gtin_type",
  "gtin_code",
  "property_name_1",
  "property_value_1",
  "property_1_image",
  "property_name_2",
  "property_value_2",
  "property_name_3",
  "property_value_3",
  "parcel_weight",
  "parcel_length",
  "parcel_width",
  "parcel_height",
  "delivery",
  "price",
  "quantity",
  "seller_sku",
  "maximum_order_quantity",
  "cumulative_order_quantity",
  "size_chart",
  "special_product_listing_type",
  "auction_starting_price",
  "is_live_only",
  "manufacturer_ids",
  "rp_ids",
  "product_property/100334",
  "product_property/100337",
  "product_property/100340",
  "product_property/100341",
  "product_property/100342",
  "product_property/100343",
  "product_property/100346",
  "product_property/100358",
  "product_property/100365",
  "product_property/100380",
  "product_property/101469",
  "product_property/101610",
  "product_property/101611",
  "product_property/102272",
  "product_property/102408",
  "product_property/102605",
  "qualification/1729439947134305535",
  "qualification/7080055018992961285",
  "aimed_product_status",
];

const TEMPLATE_ROW_2 = [
  "V5.0.2",
  "create_product",
  "metric",
  "category_v2",
  "",
  TEMPLATE_LOG_ID,
  "normal_file",
  "TikTok Shop (0)",
];

const TEMPLATE_ROW_3 = [
  "Category",
  "Brand",
  "Product name",
  "Product description",
  "Main image",
  "Image 2",
  "Image 3",
  "Image 4",
  "Image 5",
  "Image 6",
  "Image 7",
  "Product Image 8",
  "Product Image 9",
  "Identifier code type",
  "Identifier code",
  "Primary variation name (theme)",
  "Primary variation value (option)",
  "Primary variation image 1",
  "Secondary variation name (theme)",
  "Secondary variation value (option)",
  "Third variation name (theme)",
  "Third variation value (option)",
  "Parcel weight(g)",
  "Parcel length(cm)",
  "Parcel width(cm)",
  "Parcel height(cm)",
  "Delivery options",
  "Retail Price (Local Currency)",
  "Quantity",
  "Seller SKU",
  "Maximum purchase per order",
  "Total purchase per customer",
  "Size Chart",
  "Selling format",
  "Starting bid",
  "LIVE-only product",
  "Manufacturer ID",
  "Responsible Person (RP) ID",
  "Skin type",
  "Shelf life",
  "Contains alcohol or aerosol",
  "Allergen information",
  "Net weight",
  "Volume",
  "Ingredients",
  "Skincare benefits",
  "Body care benefits",
  "Cautions or warnings",
  "Safety warining",
  "Contains batteries or cells?",
  "How batteries are packed",
  "Chargeable",
  "DG battery type",
  "Battery characteristics",
  "UN38.3 Test Summary or Safety Data Sheet (SDS) for products with batteries",
  "Cosmetics Ingredients Labelling",
  "Product status",
];

const TEMPLATE_ROW_4 = [
  "Mandatory",
  "Optional",
  "Mandatory",
  "Mandatory",
  "Mandatory",
  "Optional",
  "Optional",
  "Optional",
  "Optional",
  "Optional",
  "Optional",
  "Optional",
  "Optional",
  "Optional",
  "Optional",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Optional",
  "Conditional Mandentory",
  "Optional",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Mandatory",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Optional",
  "Mandatory",
  "Mandatory",
  "Optional",
  "Optional",
  "Optional",
  "Conditional Mandentory",
  "Optional",
  "Optional",
  "Optional",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Conditional Mandentory",
  "Optional",
];

const TEMPLATE_ROW_5 = [
  "Select the category that matches the product from the drop-down list. \n\nListing prohibited or restricted products, or assigning products to the wrong category may result in TikTok Shop taking enforcement action on both your listings and your seller account.",
  "Select a brand that matches the product from the drop-down menu.\nIf no brand is selected, it will be left empty and considered to have no brand.",
  "Product name must be less than 255 characters\n• Enter the title of your product.\n• If there are multiple SKUs, keep the titles consistent.",
  "Provide a detailed description of the product, such as product specifications, materials, box content and so on.\nA structured and informative product description can help customers make purchase decisions.\nIt's recommended to provide 3-5 selling points and each one can be described within 250 characters, like feel, usage and benefits, etc.\nMake them easy to read by using segmentation, numbering, etc.",
  "Add the URL of your product's main image in this column. We recommend uploading the images to Media Centre and paste them here, or you can choose public image URLs.\n\nTo ensure your listing's success, upload high quality images.\n• Main product image aspect ratio: Between 3:4 and 4:3.\n• Picture pixel range: Between 100×100 px and 1200×1200 px; the higher, the clearer.\n• Image size must not exceed 5 MB\nIt's recommended to use a white background image as the first image instead of using an image with other elements.\nGood images make it easy for customers to evaluate the product. Images should be clear, informative, and attractive.",
  "Add the URLs of your product's additional images in this column. We recommend uploading the images to Media Centre and paste them here, or you can choose public image URLs.",
  "Add the URLs of your product's additional images in this column. We recommend uploading the images to Media Centre and paste them here, or you can choose public image URLs.",
  "Add the URLs of your product's additional images in this column. We recommend uploading the images to Media Centre and paste them here, or you can choose public image URLs.",
  "Add the URLs of your product's additional images in this column. We recommend uploading the images to Media Centre and paste them here, or you can choose public image URLs.",
  "Add the URLs of your product's additional images in this column. We recommend uploading the images to Media Centre and paste them here, or you can choose public image URLs.",
  "Add the URLs of your product's additional images in this column. We recommend uploading the images to Media Centre and paste them here, or you can choose public image URLs.",
  "Add the URLs of your product's additional images in this column. We recommend uploading the images to Media Centre and paste them here, or you can choose public image URLs.",
  "Add the URLs of your product's additional images in this column. We recommend uploading the images to Media Centre and paste them here, or you can choose public image URLs.",
  "Select the identifier code type from the drop-down menu",
  "Please enter the identifier code.\nFor more infomation: https://seller-uk.tiktok.com/university/essay?knowledge_id=10011351",
  "You can select from the recommended variation name or add a new one. Only text input is supported (max. 20 characters). If your products come with different variations, provide another one here.",
  "Add at least 1 specific option corresponding to the variation name (example: enter 'white' if variation name is 'colour'). Each variation must not exceed 50 characters. Variations must have the same product name and package dimensions. View examples in 'Example' sheet.",
  "Add the URL of the variation in this column. Make sure the image represents the product variation. We recommend uploading the images to Media Centre and paste them here, or you can choose public image URLs.",
  "You can select from the recommended variation name or add a new one. Only text input is supported (max. 20 characters). If your products come with different variations, provide another one here.",
  "Complete this column only if your product has additional variations on top of the previous \"Variation\" column.\n\nAdd additional variations, such as sizes available in each colour. Limit entry to 50 characters.\n\nFor example, a product in red and black, with each variation available in two sizes (small and medium), will require entries in four rows.\n\nVariations must have the same product name and package dimensions. To see examples, view the sheet titled \"Example.\"",
  "You can select from the recommended variation name or add a new one. Only text input is supported (max. 20 characters). If your products come with different variations, provide another one here.",
  "Complete this column only if your product has additional variations on top of the previous \"Variation\" column.\n\nAdd additional variations, such as sizes available in each colour. Limit entry to 50 characters.\n\nFor example, a product in red and black, with each variation available in two sizes (small and medium), will require entries in four rows.\n\nVariations must have the same product name and package dimensions. To see examples, view the sheet titled \"Example.\"",
  "The weight of the package, not the product itself.\nEnter the weight of the product and its packaging, not just the product's weight.\n\nThe weight and dimensions of the first SKU are used to calculate the shipping fee and method for all variations, even when variations show different values.",
  "The shipping fee and method for all variations are based on the first SKU's dimensions. Make sure that the dimensions for all SKUs are accurate.",
  "",
  "",
  "The delivery options for this product are the same as the delivery options for the shop. ",
  "Enter the price of the product or variant. DO NOT include any currency symbols.",
  "The stock quantity of the product.",
  "Identifier of the product or variant. This is used to quickly find the item in other systems.",
  "Please enter a quantity between 1 and 20.\nThis will apply to all SKUs for this product. Make sure this aligns with your strategy so you don't unintentionally limit sales.\nLimits apply per product. By default, we use the value from the first variant of each product.",
  "Please enter a quantity between 1 and 100. It must be equal to or more than the maximum purchase per order.\nThis sets the total lifetime limit a customer can buy across multiple orders. For example, if set to 2, a customer can purchase up to 2 of each SKU in total. Removing this limit will reset the count.\nLimits apply per product. By default, we use the value from the first variant of each product.",
  "Copy the URL or enter the size chart template ID here.\nThis field is not supported for some product categories. If you enter information for a product in an affected category, the information entered for this field won't be published. Other information will be published as normal. ",
  "Choose Fixed price, LIVE auction or both. Fixed price is selected by default. LIVE auctions require a starting bid price.",
  "This field is required for auction products.",
  "Turn this on to make the product visible only in LIVE streams. Customers with a direct link can still purchase it.",
  "Enter or select manufacturer IDs from the dropdown (if you've already added them in Qualification Centre). You can add up to 10 IDs and separate them with commas.\n\nWhere there are multiple items sold as a part of a bundle, please specify the correct Manufacturer details for all items. Where these details are the same for all items (i.e. the same Manufacturer details apply to all items), only one set of Manufacturer details is required.",
  "Enter or select RP IDs from the dropdown (if you've already added them in Qualification Centre). You can add up to 10 IDs and separate them with commas.\n\nWhere there are multiple items sold as a part of a bundle, please specify the correct Responsible Person details for all items. Where these details are the same for all items (i.e. the same Responsible Person details apply to all items), only one set of Responsible Person details is required.",
  "Select a value from the drop-down menu",
  "Select a value from the drop-down menu",
  "Select a value from the drop-down menu",
  "Select a value from the drop-down menu",
  "Select a value from the drop-down menu",
  "Select a value from the drop-down menu",
  "Select a value from the drop-down menu",
  "Select a value from the drop-down menu",
  "Select a value from the drop-down menu",
  "Select a value from the drop-down menu",
  "Select a value from the drop-down menu or enter a custom value",
  "Select a value from the drop-down menu",
  "Select a value from the drop-down menu",
  "Select a value from the drop-down menu",
  "Select a value from the drop-down menu or enter a custom value",
  "Select a value from the drop-down menu",
  "[Upload a single image URL or use HTML to upload multiple images] Upload the SDS or UN38.3 for products with batteries. Find them on the manufacturer's website. View example.",
  "[Upload a single image URL or use HTML to upload multiple images] Upload a photo of the product parcel labelling that clearly shows mandatory legal information in the official local language. These include ingredients, usage precautions, and the expiration date.\n\nWhere there are multiple items sold as a part of a bundle, please clearly indicate which specific product the certification pertains to in the uploaded file or image.",
  "Select a status from the drop-down menu. Only active and draft products can be published. Drafts can be edited in bulk online.",
];

const TEMPLATE_ROW_6 = [
  "Women's dresses/Formal dresses/Business dresses",
  "Vivienne Westwood (0123327)",
  "Women's evening dress, luxury, one-shoulder",
  "• Solid colours: Heather colours: 100% cotton Cotton 60%, Polyester 40%",
  "https://p16-oec-va.ibyteimg.com/tos-maliva-i-o3syd03w52-us/a2222d9c65ef47c182034bc6a45e68be~tplv-o3syd03w52-origin-jpeg.jpeg",
  "https://p16-oec-va.ibyteimg.com/tos-maliva-i-o3syd03w52-us/a2222d9c65ef47c182034bc6a45e68be~tplv-o3syd03w52-origin-jpeg.jpeg",
  "https://p16-oec-va.ibyteimg.com/tos-maliva-i-o3syd03w52-us/a2222d9c65ef47c182034bc6a45e68be~tplv-o3syd03w52-origin-jpeg.jpeg",
  "https://p16-oec-va.ibyteimg.com/tos-maliva-i-o3syd03w52-us/a2222d9c65ef47c182034bc6a45e68be~tplv-o3syd03w52-origin-jpeg.jpeg",
  "https://p16-oec-va.ibyteimg.com/tos-maliva-i-o3syd03w52-us/a2222d9c65ef47c182034bc6a45e68be~tplv-o3syd03w52-origin-jpeg.jpeg",
  "https://p16-oec-va.ibyteimg.com/tos-maliva-i-o3syd03w52-us/a2222d9c65ef47c182034bc6a45e68be~tplv-o3syd03w52-origin-jpeg.jpeg",
  "https://p16-oec-va.ibyteimg.com/tos-maliva-i-o3syd03w52-us/a2222d9c65ef47c182034bc6a45e68be~tplv-o3syd03w52-origin-jpeg.jpeg",
  "https://p16-oec-va.ibyteimg.com/tos-maliva-i-o3syd03w52-us/a2222d9c65ef47c182034bc6a45e68be~tplv-o3syd03w52-origin-jpeg.jpeg",
  "https://p16-oec-va.ibyteimg.com/tos-maliva-i-o3syd03w52-us/a2222d9c65ef47c182034bc6a45e68be~tplv-o3syd03w52-origin-jpeg.jpeg",
  "GTIN (1)",
  "000000000000",
  "Colour",
  "Black/White/Pink",
  "https://p16-oec-va.ibyteimg.com/tos-maliva-i-o3syd03w52-us/a2222d9c65ef47c182034bc6a45e68be~tplv-o3syd03w52-origin-jpeg.jpeg",
  "Size",
  "Small/Medium/Large",
  "",
  "",
  200,
  10,
  15,
  20,
  "The delivery options for this product are the same as the delivery options for the shop. ",
  1200,
  100,
  "6920152401020",
  3,
  3,
  "https://seller-id.tiktok.com/product/size chart",
  "Auction product",
  "",
  "",
  "ID1,ID2,ID3",
  "ID1,ID2,ID3",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "https://p16-oec-general.tiktokcdn-eu.com/tos-maliva-i-o3syd03w52-us/f4be8eb401034ae28af79c697999e0ef~tplv-o3syd03w52-origin-jpeg.jpeg?dr=11254&t=555f072d&ps=933b5bde&shp=2c1af732&shcp=f6476455&idc=no1a&from=739964722",
  "https://p19-oec-eu-common-no.tiktokcdn-eu.com/tos-no1a-i-t5fjg24jzw-no/2890dbaabcc64fe19b8f2d052bdcf673~tplv-t5fjg24jzw-origin-jpeg.jpeg?dr=11254&t=555f072d&ps=933b5bde&shp=2c1af732&shcp=f6476455&idc=no1a&from=739964722",
  "Active(1)",
];

const HIDDEN_STYLE_MAP = {
  A: CATEGORY_VALUE,
  C: "Mandatory",
  D: "Mandatory",
  E: "Mandatory",
  W: "Mandatory",
  X: "Mandatory",
  Y: "Mandatory",
  Z: "Mandatory",
  AB: "Mandatory",
  AC: "Mandatory",
  AM: "Forbid",
  AN: "Forbid",
  AO: "Forbid",
  AP: "Forbid",
  AQ: "Forbid",
  AR: "Forbid",
  AS: "Forbid",
  AT: "Forbid",
  AU: "Forbid",
  AV: "Forbid",
  AW: "Optional",
  AX: "Mandatory",
  AY: "Optional",
  AZ: "Optional",
  BA: "Optional",
  BB: "Optional",
  BC: "Optional",
  BD: "Optional",
};

const HIDDEN_ATTR_ROWS = [
  [CATEGORY_VALUE, "Choking hazard: Not suitable for children under the age of 3.", CATEGORY_VALUE, "Batteries", CATEGORY_VALUE, "Replaceable battery", CATEGORY_VALUE, "Yes", CATEGORY_VALUE, "Lithium", CATEGORY_VALUE, "Button cell battery"],
  [CATEGORY_VALUE, "To be used under the direct supervision of an adult.", CATEGORY_VALUE, "None", CATEGORY_VALUE, "No battery", CATEGORY_VALUE, "No", CATEGORY_VALUE, "Nickel cadmium", CATEGORY_VALUE, "Non-button cell battery"],
  [CATEGORY_VALUE, "Not suitable for children under age grade on the package. for use under adult supervision.", "", "", CATEGORY_VALUE, "Batteries built-in", "", "", CATEGORY_VALUE, "Manganese dioxide", "", ""],
  [CATEGORY_VALUE, "Protective equipment should be worn. not to be used in traffic.", "", "", CATEGORY_VALUE, "Batteries packed separately", "", "", CATEGORY_VALUE, "Silver oxide", "", ""],
  [CATEGORY_VALUE, "Only to be used in water in which the child is within its depth and under adult supervision.", "", "", CATEGORY_VALUE, "Batteries only", "", "", CATEGORY_VALUE, "Zinc air", "", ""],
  [CATEGORY_VALUE, "Toy inside. adult supervision recommended.", "", "", "", "", "", "", CATEGORY_VALUE, "Alkaline", "", ""],
  [CATEGORY_VALUE, "This toy does not provide protection.", "", "", "", "", "", "", CATEGORY_VALUE, "Zinc carbon", "", ""],
  [CATEGORY_VALUE, "Contains fragrances that may cause allergies.", "", "", "", "", "", "", CATEGORY_VALUE, "Silver", "", ""],
  ["", "", "", "", "", "", "", "", CATEGORY_VALUE, "Lithium polymer", "", ""],
  ["", "", "", "", "", "", "", "", CATEGORY_VALUE, "Zinc chloride", "", ""],
  ["", "", "", "", "", "", "", "", CATEGORY_VALUE, "Zinc", "", ""],
  ["", "", "", "", "", "", "", "", CATEGORY_VALUE, "Zinc silver", "", ""],
  ["", "", "", "", "", "", "", "", CATEGORY_VALUE, "Nickel metal hydride", "", ""],
  ["", "", "", "", "", "", "", "", CATEGORY_VALUE, "Lead", "", ""],
  ["", "", "", "", "", "", "", "", CATEGORY_VALUE, "Lithium ion", "", ""],
  ["", "", "", "", "", "", "", "", CATEGORY_VALUE, "Nickel zinc", "", ""],
  ["", "", "", "", "", "", "", "", CATEGORY_VALUE, "Lead acid", "", ""],
  ["", "", "", "", "", "", "", "", CATEGORY_VALUE, "Alkaline manganese dioxide", "", ""],
  ["", "", "", "", "", "", "", "", CATEGORY_VALUE, "Mercuric oxide", "", ""],
];

const INSTRUCTION_ROWS = [
  ["Cell Format", "Explanation", ""],
  ["", "Cells with red borders are required.", ""],
  ["", "Cells in grey can be left blank.", ""],
  ["Make sure to fill in all the mandatory fields before publishing", "", ""],
  ["Warehouse configuration must be completed before products are listed", "", ""],
  ["", "", ""],
  ["Field", "Mandatory/optional", "Description"],
  ["Category", "Mandatory", "Select the category that matches the product from the <b>drop-down list</b>. \n\nListing prohibited or restricted products, or assigning products to the wrong category may result in TikTok Shop taking enforcement action on both your listings and your seller account."],
  ["Brand", "Optional", "Select a brand that matches the product from the <b>drop-down menu</b>.\nIf no brand is selected, it will be left empty and considered to have no brand."],
  ["Product name", "Mandatory", "Product name must be less than 255 characters\n• Enter the title of your product.\n• If there are multiple SKUs, keep the titles consistent."],
  ["Product description", "Mandatory", "Provide a detailed description of the product, such as product specifications, materials, box content and so on.\nA structured and informative product description can help customers make purchase decisions.\nIt's recommended to provide 3-5 selling points and each one can be described within 250 characters, like feel, usage and benefits, etc.\nMake them easy to read by using segmentation, numbering, etc."],
  ["Main image", "Mandatory", "Add the URL for your product's cover image in this column. High-quality images are essential for your listing's success.\n \nWe recommend you upload images to the Media Centre first. After uploading the images, copy the URL links and add them to the appropriate column.\n \nRefer to the sheet \"Image\" in this workbook for more detailed information."],
  ["Image 2", "Optional", "Add the URLs of your product's additional images in this column. We recommend uploading the images to Media Centre and paste them here, or you can choose public image URLs."],
  ["Image 3", "Optional", ""],
  ["Image 4", "Optional", "Add the URLs of your product's additional images in this column. We recommend uploading the images to Media Centre and paste them here, or you can choose public image URLs."],
  ["Image 5", "Optional", "Add the URLs of your product's additional images in this column. We recommend uploading the images to Media Centre and paste them here, or you can choose public image URLs."],
  ["Image 6", "Optional", "Add the URLs of your product's additional images in this column. We recommend uploading the images to Media Centre and paste them here, or you can choose public image URLs."],
  ["Image 7", "Optional", "Add the URLs of your product's additional images in this column. We recommend uploading the images to Media Centre and paste them here, or you can choose public image URLs."],
  ["Product Image 8", "Optional", "Add the URLs of your product's additional images in this column. We recommend uploading the images to Media Centre and paste them here, or you can choose public image URLs."],
  ["Product Image 9", "Optional", "Add the URLs of your product's additional images in this column. We recommend uploading the images to Media Centre and paste them here, or you can choose public image URLs."],
  ["Identifier code type", "Optional", "Select the identifier code type from the <b>drop-down menu</b>"],
  ["Identifier code", "Optional", "Please enter the identifier code.\nFor more infomation: https://seller-uk.tiktok.com/university/essay?knowledge_id=10011351"],
  ["Primary variation name (theme)", "Conditional Mandentory", "You can select from the recommended variation name or add a new one. Only text input is supported (max. 20 characters). If your products come with different variations, provide another one here."],
  ["Primary variation value (option)", "Conditional Mandentory", "Add at least 1 specific option corresponding to the variation name (example: enter 'white' if variation name is 'colour'). Each variation must not exceed 50 characters. Variations must have the same product name and package dimensions. View examples in 'Example' sheet."],
  ["Primary variation image 1", "Optional", "Add the URL of the variation in this column. Make sure the image represents the product variation. We recommend uploading the images to Media Centre and paste them here, or you can choose public image URLs."],
  ["Secondary variation name (theme)", "Conditional Mandentory", "You can select from the recommended variation name or add a new one. Only text input is supported (max. 20 characters). <b>If your products come with different variations, provide another one here.</b>"],
  ["Secondary variation value (option)", "Optional", "Complete this column only if your product has additional variations on top of the previous \"Variation\" column.\n\nAdd additional variations, such as sizes available in each colour. Limit entry to 50 characters.\n\nFor example, a product in red and black, with each variation available in two sizes (small and medium), will require entries in four rows.\n\nVariations must have the same product name and package dimensions. To see examples, view the sheet titled \"Example.\""],
  ["Third variation name (theme)", "Conditional Mandentory", "You can select from the recommended variation name or add a new one. Only text input is supported (max. 20 characters). <b>If your products come with different variations, provide another one here.</b>"],
  ["Third variation value (option)", "Conditional Mandentory", "Complete this column only if your product has additional variations on top of the previous \"Variation\" column.\n\nAdd additional variations, such as sizes available in each colour. Limit entry to 50 characters.\n\nFor example, a product in red and black, with each variation available in two sizes (small and medium), will require entries in four rows.\n\nVariations must have the same product name and package dimensions. To see examples, view the sheet titled \"Example.\""],
  ["Parcel weight(g)", "Mandatory", "The weight of the package, not the product itself.\nEnter the weight of the product and its packaging, not just the product's weight.\n\nThe weight and dimensions of the first SKU are used to calculate the shipping fee and method for all variations, even when variations show different values."],
  ["Parcel length(cm)", "Conditional Mandentory", "The shipping fee and method for all variations are based on the first SKU's dimensions. Make sure that the dimensions for all SKUs are accurate."],
  ["Parcel width(cm)", "Conditional Mandentory", ""],
  ["Parcel height(cm)", "Conditional Mandentory", ""],
  ["Delivery options", "Optional", "The delivery options for this product are the same as the delivery options for the shop. "],
  ["Retail Price (Local Currency)", "Mandatory", "Enter the price of the product or variant. DO NOT include any currency symbols."],
  ["Quantity", "Mandatory", "The stock quantity of the product."],
  ["Seller SKU", "Optional", "Identifier of the product or variant. This is used to quickly find the item in other systems."],
  ["Maximum purchase per order", "Optional", "Please enter a quantity between 1 and 20.\nThis will apply to all SKUs for this product. Make sure this aligns with your strategy so you don't unintentionally limit sales.\nLimits apply per product. By default, we use the value from the first variant of each product."],
  ["Total purchase per customer", "Optional", "Please enter a quantity between 1 and 100. It must be equal to or more than the maximum purchase per order.\nThis sets the total lifetime limit a customer can buy across multiple orders. For example, if set to 2, a customer can purchase up to 2 of each SKU in total. Removing this limit will reset the count.\nLimits apply per product. By default, we use the value from the first variant of each product."],
  ["Size Chart", "Conditional Mandentory", "Copy the URL or enter the size chart template ID here.\nThis field is not supported for some product categories. If you enter information for a product in an affected category, the information entered for this field won't be published. Other information will be published as normal. "],
  ["Selling format", "Optional", "Choose Fixed price, LIVE auction or both. Fixed price is selected by default. LIVE auctions require a starting bid price."],
  ["Starting bid", "Optional", "This field is required for auction products."],
  ["LIVE-only product", "Optional", "Turn this on to make the product visible only in LIVE streams. Customers with a direct link can still purchase it."],
  ["Manufacturer ID", "Conditional Mandentory", "Enter or select manufacturer IDs from the dropdown (if you've already added them in Qualification Centre). You can add up to 10 IDs and separate them with commas.\n\nWhere there are multiple items sold as a part of a bundle, please specify the correct Manufacturer details for all items. Where these details are the same for all items (i.e. the same Manufacturer details apply to all items), only one set of Manufacturer details is required."],
  ["Responsible Person (RP) ID", "Conditional Mandentory", "Enter or select RP IDs from the dropdown (if you've already added them in Qualification Centre). You can add up to 10 IDs and separate them with commas.\n\nWhere there are multiple items sold as a part of a bundle, please specify the correct Responsible Person details for all items. Where these details are the same for all items (i.e. the same Responsible Person details apply to all items), only one set of Responsible Person details is required."],
  ["Product status", "Optional", "Select a status from the <b>drop-down menu</b>. Only active and draft products can be published. Drafts can be edited in bulk online."],
  ["", "", ""],
  ["Data Usage Statement", "By submitting the URLs, you hereby grant us a global, non-revocable, royalty free, indefinite, non-exclusive licence to utilize, reproduce, exhibit, distribute, publicly present, and communicate to the public, the URLs and any photographs, trademarks, logos featured on the websites submitted (\"Product Materials\"). You confirm and declare that you possess either full rights to the Product Materials or have obtained all required licences to utilize them in TikTok Shop. You further release TikTok from any claims arising out of TikTok's use of the Product Materials.", ""],
];

const IMAGE_SHEET_ROWS = [
  ["Image guidelines and requirements", "Examples"],
  ["Products on TikTok Shop must have clear and accurate images. Images should only show the products for sale and be consistent with product names and descriptions.", ""],
  ["TikTok Shop reserves the right to decline images that don't meet our guidelines or requirements.", ""],
  ["When you upload images, you confirm that you have verified your rights and permissions to use the images for commercial purposes.", ""],
  ["We recommend uploading at least 5 images for each product, including front and back images. Additional images should show the product from different angles and showcase product details.\n\nAlways use high-quality images. They are the primary way customers learn about your product. ", ""],
  ["Supported image file formats include JPEG, JPG or PNG.", ""],
  ["The minimum image resolution is 600x600 pixels. We recommend using 1600x1600 pixels.\n ", ""],
  ["", ""],
  ["Main image", ""],
  ["Optimise the quality of main image. The main image is your customer's first and most important impression of your product. ", ""],
  ["Use a white background for your main image. The color parameters are (RGB 255, 255, 255).", ""],
  ["Main images must have an aspect ratio of 3:4 to 4:3, and the longest side must be at least 600 pixels.", ""],
  ["Your product should occupy at least 85% of the available space in the main image.", ""],
  ["", ""],
  ["Additional images", ""],
  ["Add at least 4 additional images. Use the additional images to highlight features not shown in the main image. Showcase different angles and details and add close-up images of your products.", ""],
  ["A white background is recommended for additional images but is not mandatory.", ""],
  ["", ""],
  ["Variant images", ""],
  ["Variant images should show differences in colour, size or other variations to assist customers in purchasing decisions.", ""],
  ["A white background is recommended for variant images but is not mandatory.", ""],
  ["", ""],
  ["Instructions for Uploading Images", ""],
  ["What is an image URL? \nAn image URL is a web address specifying an image's location. The URL must link directly to the image. It typically ends with or includes a file extension that indicates the image format, such as \".jpg\" or \".png.\" For example, https://example.com/images/picture.jpg.", ""],
  ["You can upload image files in 2 ways:", ""],
  ["1) For images stored on your computer\n \nIf you've named and saved product image files on your computer, you can upload your image files to TikTok Shop's Media Centre.\n \nAfter you upload image files, copy the provided URL links for each image.\n \nPaste image URLs into the correct spreadsheet columns for main, additional or variant images.", ""],
  ...Array.from({ length: 14 }, () => ["", ""]),
  ["2) For images stored online\n \nIf you've named and saved product image files on a web server, you can add image URLs to your product listing.\n \nTo find the URL, right-click on the image on your server and select \"Copy image address,\" \"URL\" or \"Location.\"\n \nPaste image URLs into the correct spreadsheet columns for main, additional or variant images.", ""],
];

const EXAMPLE_SHEET_ROWS = [
  ["Example", "Category", "Brand", "Product name", "Product description", "Main image", "Image 2", "Image 3", "Image 4", "Image 5", "Image 6", "Image 7", "Product Image 8", "Product Image 9", "Identifier code type", "Identifier code", "Primary variation name (theme)", "Primary variation value (option)", "Primary variation image 1", "Secondary variation name (theme)", "Secondary variation value (option)", "Third variation name (theme)", "Third variation value (option)", "Parcel weight(g)", "Parcel length(cm)", "Parcel width(cm)", "Parcel height(cm)", "Delivery options", "Retail Price (Local Currency)", "Quantity", "Seller SKU", "Maximum purchase per order", "Total purchase per customer", "Size Chart", "Selling format", "Starting bid", "LIVE-only product", "Manufacturer ID", "Responsible Person (RP) ID", "Product status"],
  ["A single product with one SKU\nExample: one set of lipsticks", "Makeup/lipstick & lip gloss (601534)", "Sophia (011234)", "Velvet lipstick 6 pcs set long-lasting non-stick cup non-fade waterproof", "Long-lasting waterproof velvet nude matte liquid lipstick set\nColour: red, pink, brown, purple, orange, garnet, cherry, rose red, nude, wild mushroom", "https://seller.tiktok.com/product/detail page1.jpg", "https://seller.tiktok.com/product/detail page2.jpg", "https://seller.tiktok.com/product/detail page3.jpg", "https://seller.tiktok.com/product/detail page4.jpg", "https://seller.tiktok.com/product/detail page5.jpg", "https://seller.tiktok.com/product/detail page6.jpg", "https://seller.tiktok.com/product/detail page7.jpg", "https://seller.tiktok.com/product/detail page8.jpg", "https://seller.tiktok.com/product/detail page9.jpg", "GTIN (1)", "000000000000", "Colour", "", "https://seller.tiktok.com/product/detail page1.jpg", "", "", "", "", 1, 10, 15, 20, "Default", 20, 1000, "6920152401020", "", "", "https://seller.tiktok.com/product/detail size_chart.jpg", "", "", "", "", "", ""],
  [],
  ["A product with 2 options for one variation\nExample: lipsticks in red/pink", "Makeup/lipstick & lip gloss (601534)", "Sophia (011234)", "Velvet lipstick long-lasting non-stick cup non-fade waterproof", "Long-lasting waterproof velvet nude matte liquid lipstick\nColour: red, pink", "https://seller.tiktok.com/product/detail page1.jpg", "https://seller.tiktok.com/product/detail page2.jpg", "https://seller.tiktok.com/product/detail page3.jpg", "https://seller.tiktok.com/product/detail page4.jpg", "https://seller.tiktok.com/product/detail page5.jpg", "https://seller.tiktok.com/product/detail page6.jpg", "https://seller.tiktok.com/product/detail page7.jpg", "https://seller.tiktok.com/product/detail page8.jpg", "https://seller.tiktok.com/product/detail page9.jpg", "GTIN (1)", "000000000000", "Colour", "Pink", "https://seller.tiktok.com/product/detail page1.jpg", "Variation name 2", "", "", "", 1, 10, 10, 20, "Default", 5, 1000, "6920152401020", "", "", "https://seller.tiktok.com/product/detail size_chart.jpg", "", "", "", "", "", ""],
  ["", "Makeup/lipstick & lip gloss (601534)", "Sophia (011234)", "Velvet lipstick long-lasting non-stick cup non-fade waterproof", "Long-lasting waterproof velvet nude matte liquid lipstick\nColour: red, pink", "https://seller.tiktok.com/product/detail page1.jpg", "https://seller.tiktok.com/product/detail page2.jpg", "https://seller.tiktok.com/product/detail page3.jpg", "https://seller.tiktok.com/product/detail page4.jpg", "https://seller.tiktok.com/product/detail page5.jpg", "https://seller.tiktok.com/product/detail page6.jpg", "https://seller.tiktok.com/product/detail page7.jpg", "https://seller.tiktok.com/product/detail page8.jpg", "https://seller.tiktok.com/product/detail page9.jpg", "GTIN (1)", "000000000001", "Colour", "Red", "https://seller.tiktok.com/product/detail page1.jpg", "Variation name 2", "", "", "", 1, 10, 10, 20, "Default", 5, 1000, "6920152401021", "", "", "https://seller.tiktok.com/product/detail size_chart.jpg", "", "", "", "", "", ""],
  [],
  ["A product with 2 variations, and each variation has 2 options\nExample: lipsticks in red 2 g/pink 2 g/red 5 g/pink 5 g", "Makeup/lipstick & lip gloss (601534)", "Sophia (011234)", "Velvet lipstick long-lasting non-stick cup non-fade waterproof", "Long-lasting waterproof velvet nude matte liquid lipstick\nColour: red, pink\nSize: 2 g, 5 g", "https://seller.tiktok.com/product/detail page1.jpg", "https://seller.tiktok.com/product/detail page2.jpg", "https://seller.tiktok.com/product/detail page3.jpg", "https://seller.tiktok.com/product/detail page4.jpg", "https://seller.tiktok.com/product/detail page5.jpg", "https://seller.tiktok.com/product/detail page6.jpg", "https://seller.tiktok.com/product/detail page7.jpg", "https://seller.tiktok.com/product/detail page8.jpg", "https://seller.tiktok.com/product/detail page9.jpg", "GTIN (1)", "000000000000", "Colour", "Red", "https://seller.tiktok.com/product/detail page1.jpg", "Variation name 2", "Small/Medium/Large", "", "", 1, 5, 10, 15, "Default", 3, 100, "6920152401020", "", "", "https://seller.tiktok.com/product/detail size_chart.jpg", "", "", "", "", "", ""],
  ["", "Makeup/lipstick & lip gloss (601534)", "Sophia (011234)", "Velvet lipstick long-lasting non-stick cup non-fade waterproof", "Long-lasting waterproof velvet nude matte liquid lipstick\nColour: red, pink\nSize: 2 g, 5 g", "https://seller.tiktok.com/product/detail page1.jpg", "https://seller.tiktok.com/product/detail page2.jpg", "https://seller.tiktok.com/product/detail page3.jpg", "https://seller.tiktok.com/product/detail page4.jpg", "https://seller.tiktok.com/product/detail page5.jpg", "https://seller.tiktok.com/product/detail page6.jpg", "https://seller.tiktok.com/product/detail page7.jpg", "https://seller.tiktok.com/product/detail page8.jpg", "https://seller.tiktok.com/product/detail page9.jpg", "GTIN (1)", "000000000000", "Colour", "Red", "https://seller.tiktok.com/product/detail page1.jpg", "Variation name 2", "5 g", "", "", 1, 5, 10, 15, "Default", 3, 100, "6920152401020", "", "", "https://seller.tiktok.com/product/detail size_chart.jpg", "", "", "", "", "", ""],
  ["", "Makeup/lipstick & lip gloss (601534)", "Sophia (011234)", "Velvet lipstick long-lasting non-stick cup non-fade waterproof", "Long-lasting waterproof velvet nude matte liquid lipstick\nColour: red, pink\nSize: 2 g, 5 g", "https://seller.tiktok.com/product/detail page1.jpg", "https://seller.tiktok.com/product/detail page2.jpg", "https://seller.tiktok.com/product/detail page3.jpg", "https://seller.tiktok.com/product/detail page4.jpg", "https://seller.tiktok.com/product/detail page5.jpg", "https://seller.tiktok.com/product/detail page6.jpg", "https://seller.tiktok.com/product/detail page7.jpg", "https://seller.tiktok.com/product/detail page8.jpg", "https://seller.tiktok.com/product/detail page9.jpg", "GTIN (1)", "000000000000", "Colour", "Pink", "https://seller.tiktok.com/product/detail page1.jpg", "Variation name 2", "Small/Medium/Large", "", "", 1, 5, 10, 15, "Default", 3, 100, "6920152401020", "", "", "https://seller.tiktok.com/product/detail size_chart.jpg", "", "", "", "", "", ""],
  ["", "Makeup/lipstick & lip gloss (601534)", "Sophia (011234)", "Velvet lipstick long-lasting non-stick cup non-fade waterproof", "Long-lasting waterproof velvet nude matte liquid lipstick\nColour: red, pink\nSize: 2 g, 5 g", "https://seller.tiktok.com/product/detail page1.jpg", "https://seller.tiktok.com/product/detail page2.jpg", "https://seller.tiktok.com/product/detail page3.jpg", "https://seller.tiktok.com/product/detail page4.jpg", "https://seller.tiktok.com/product/detail page5.jpg", "https://seller.tiktok.com/product/detail page6.jpg", "https://seller.tiktok.com/product/detail page7.jpg", "https://seller.tiktok.com/product/detail page8.jpg", "https://seller.tiktok.com/product/detail page9.jpg", "GTIN (1)", "000000000000", "Colour", "Pink", "https://seller.tiktok.com/product/detail page1.jpg", "Variation name 2", "5 g", "", "", 1, 5, 10, 15, "Default", 3, 100, "6920152401020", "", "", "https://seller.tiktok.com/product/detail size_chart.jpg", "", "", "", "", "", ""],
];

const UNAVAILABLE_CATEGORIES = [
  "Below categories aren't available in this region for now. You can't select these categories, and products belonging to them won't be approved by the platform.",
  "Category",
  "Beauty & Personal Care/Bath & Body Care/Bath & Shower",
  "Beauty & Personal Care/Bath & Body Care/Bathing Accessories",
  "Beauty & Personal Care/Bath & Body Care/Body & Massage Oil",
  "Beauty & Personal Care/Bath & Body Care/Body Care Sets",
  "Beauty & Personal Care/Bath & Body Care/Body Masks",
  "Beauty & Personal Care/Bath & Body Care/Body Moisturisers",
  "Beauty & Personal Care/Bath & Body Care/Body Scrubs & Peels",
  "Beauty & Personal Care/Bath & Body Care/Body Shaping Cream",
  "Beauty & Personal Care/Bath & Body Care/Breast Cream & Lotion",
  "Beauty & Personal Care/Bath & Body Care/Deodorants & Antiperspirants",
  "Beauty & Personal Care/Bath & Body Care/Hair Removal Cream, Wax & Shave",
  "Beauty & Personal Care/Bath & Body Care/Manual Massage Tools",
  "Beauty & Personal Care/Bath & Body Care/Neck Care",
  "Beauty & Personal Care/Bath & Body Care/Sunscreen & Sun Care",
  "Beauty & Personal Care/Bath & Body Care/Talcum Powder",
  "Beauty & Personal Care/Bath & Body Care/Tanning Oils & Self Tanners",
  "Beauty & Personal Care/Eye & Ear Care/Contact Lens",
  "Beauty & Personal Care/Eye & Ear Care/Contact Lens Conditioning Kits/Contact Lens Conditioning Kits",
  "Beauty & Personal Care/Eye & Ear Care/Contact Lens Conditioning Kits/Contact Lens Handlers",
  "Beauty & Personal Care/Eye & Ear Care/Contact Lens Solutions & Eyedrops/Contact Lens Solutions",
  "Beauty & Personal Care/Eye & Ear Care/Contact Lens Solutions & Eyedrops/Eyedrops",
  "Beauty & Personal Care/Eye & Ear Care/Ear Drops",
  "Beauty & Personal Care/Eye & Ear Care/Ear Plugs",
  "Beauty & Personal Care/Eye & Ear Care/Earwax Removal",
  "Beauty & Personal Care/Eye & Ear Care/Sleep Masks",
  "Beauty & Personal Care/Feminine Care/Feminine Creams & Moisturisers",
  "Beauty & Personal Care/Feminine Care/Feminine Deodorants",
  "Beauty & Personal Care/Feminine Care/Feminine Hygiene",
  "Beauty & Personal Care/Feminine Care/Menopause Products",
  "Beauty & Personal Care/Feminine Care/Menstrual Cups",
  "Beauty & Personal Care/Feminine Care/Sanitary Towels",
  "Beauty & Personal Care/Feminine Care/Tampons",
  "Beauty & Personal Care/Fragrance/Fragrance Sets",
  "Beauty & Personal Care/Fragrance/Men's Fragrance",
  "Beauty & Personal Care/Fragrance/Unisex Fragrance",
  "Beauty & Personal Care/Fragrance/Women's Fragrance",
  "Beauty & Personal Care/Hair Care & Styling/Hair Brushes & Combs",
  "Beauty & Personal Care/Hair Care & Styling/Hair Dye",
  "Beauty & Personal Care/Hair Care & Styling/Hair Loss Products",
  "Beauty & Personal Care/Hair Care & Styling/Hair Styling Powders",
  "Beauty & Personal Care/Hair Care & Styling/Hair Treatments/Scalp Treatments",
  "Beauty & Personal Care/Hair Care & Styling/Heatless Styling Tools",
  "Beauty & Personal Care/Hair Care & Styling/Mousse & Gel",
  "Beauty & Personal Care/Hair Care & Styling/Shampoo & Conditioner",
  "Beauty & Personal Care/Hand, Foot & Nail Care/Foot Odour Control",
  "Beauty & Personal Care/Hand, Foot & Nail Care/Hand & Foot Masks",
  "Beauty & Personal Care/Hand, Foot & Nail Care/Hand Lotions, Creams & Scrubs",
  "Beauty & Personal Care/Hand, Foot & Nail Care/Hand Sanitisers",
  "Beauty & Personal Care/Hand, Foot & Nail Care/Hand Wash",
  "Beauty & Personal Care/Make-up & Perfume/Blemish Balm and Colour Control",
  "Beauty & Personal Care/Make-up & Perfume/Blusher",
  "Beauty & Personal Care/Make-up & Perfume/Body Make-up",
  "Beauty & Personal Care/Make-up & Perfume/Bronzer & Highlighter",
  "Beauty & Personal Care/Make-up & Perfume/Concealer & Foundation",
  "Beauty & Personal Care/Make-up & Perfume/Cotton Buds",
  "Beauty & Personal Care/Make-up & Perfume/Eyebrow Products",
  "Beauty & Personal Care/Make-up & Perfume/Eyelash Curlers",
  "Beauty & Personal Care/Make-up & Perfume/Eyeliner & Lipliner",
  "Beauty & Personal Care/Make-up & Perfume/Eyeshadow",
  "Beauty & Personal Care/Make-up & Perfume/False Eyelashes & Adhesives",
  "Beauty & Personal Care/Make-up & Perfume/Lash Enhancers & Primers",
  "Beauty & Personal Care/Make-up & Perfume/Lipstick & Lip Gloss",
  "Beauty & Personal Care/Make-up & Perfume/Make-up Base and Primers",
  "Beauty & Personal Care/Make-up & Perfume/Make-up Blenders & Sponges",
  "Beauty & Personal Care/Make-up & Perfume/Make-up Brushes",
  "Beauty & Personal Care/Make-up & Perfume/Make-up Fixer Spray",
  "Beauty & Personal Care/Make-up & Perfume/Make-up Remover",
  "Beauty & Personal Care/Make-up & Perfume/Make-up Sets",
  "Beauty & Personal Care/Make-up & Perfume/Makeup Mirrors",
  "Beauty & Personal Care/Make-up & Perfume/Makeup Tools",
  "Beauty & Personal Care/Make-up & Perfume/Mascara",
  "Beauty & Personal Care/Make-up & Perfume/Powder",
  "Beauty & Personal Care/Make-up & Perfume/Powder Puffs",
  "Beauty & Personal Care/Make-up & Perfume/Tattoo Machines & Kits",
  "Beauty & Personal Care/Make-up & Perfume/Tattoo Removal",
  "Beauty & Personal Care/Make-up & Perfume/Temporary Tattoos",
  "Beauty & Personal Care/Men's Care/Bath & Body Care",
  "Beauty & Personal Care/Men's Care/Hair Care",
  "Beauty & Personal Care/Men's Care/Make-up",
  "Beauty & Personal Care/Men's Care/Manual Shaving Accessories",
  "Beauty & Personal Care/Men's Care/Razors",
  "Beauty & Personal Care/Men's Care/Shaving Foam & Aftershave",
  "Beauty & Personal Care/Men's Care/Shaving Tool Sets",
  "Beauty & Personal Care/Men's Care/Skincare",
  "Beauty & Personal Care/Nail Care/Manicure & Pedicure Tools",
  "Beauty & Personal Care/Nail Care/Nail Art & Nail Polish",
  "Beauty & Personal Care/Nail Care/Nail Art Kits",
  "Beauty & Personal Care/Nail Care/Nail Treatments",
  "Beauty & Personal Care/Nail Care/Nail Varnish Removers",
  "Beauty & Personal Care/Nasal & Oral Care/Dental Floss & Picks",
  "Beauty & Personal Care/Nasal & Oral Care/Denture Care",
  "Beauty & Personal Care/Nasal & Oral Care/Mouthwash",
  "Beauty & Personal Care/Nasal & Oral Care/Nasal Cleaning",
  "Beauty & Personal Care/Nasal & Oral Care/Oral Care Kits",
  "Beauty & Personal Care/Nasal & Oral Care/Oral Spray",
  "Beauty & Personal Care/Nasal & Oral Care/Orthodontic Accessories",
  "Beauty & Personal Care/Nasal & Oral Care/Teeth Whitening",
  "Beauty & Personal Care/Nasal & Oral Care/Tongue Cleaners",
  "Beauty & Personal Care/Nasal & Oral Care/Toothbrushes",
  "Beauty & Personal Care/Nasal & Oral Care/Toothpastes",
  "Beauty & Personal Care/Personal Care Appliances/Accessories",
  "Beauty & Personal Care/Personal Care Appliances/Body Beauty Devices",
  "Beauty & Personal Care/Personal Care Appliances/Curlers & Straighteners",
  "Beauty & Personal Care/Personal Care Appliances/Electric Eyebrow Shapers",
  "Beauty & Personal Care/Personal Care Appliances/Electric Shavers",
  "Beauty & Personal Care/Personal Care Appliances/Electric Toothbrushes",
  "Beauty & Personal Care/Personal Care Appliances/Facial Beauty Devices",
  "Beauty & Personal Care/Personal Care Appliances/Hair Dryers",
  "Beauty & Personal Care/Personal Care Appliances/Hair Removal Device",
  "Beauty & Personal Care/Personal Care Appliances/Hair Trimmers & Clippers",
  "Beauty & Personal Care/Personal Care Appliances/Massage Chairs",
  "Beauty & Personal Care/Personal Care Appliances/Massage Devices",
  "Beauty & Personal Care/Personal Care Appliances/Nose & Ear Hair Trimmers",
  "Beauty & Personal Care/Personal Care Appliances/Oral Irrigators",
  "Beauty & Personal Care/Skincare/Acne Treatments",
  "Beauty & Personal Care/Skincare/Eye Treatments",
  "Beauty & Personal Care/Skincare/Face Masks",
  "Beauty & Personal Care/Skincare/Face Scrubs & Peels",
  "Beauty & Personal Care/Skincare/Facial Cleansers",
  "Beauty & Personal Care/Skincare/Facial Massage Cream",
  "Beauty & Personal Care/Skincare/Facial Sunscreen & Sun Care",
  "Beauty & Personal Care/Skincare/Lip Treatments",
  "Beauty & Personal Care/Skincare/Moisturisers & Mists",
  "Beauty & Personal Care/Skincare/Nasal Treatment",
  "Beauty & Personal Care/Skincare/Serums & essences",
  "Beauty & Personal Care/Skincare/Skin Care Kits",
  "Beauty & Personal Care/Skincare/Skincare Tools",
  "Beauty & Personal Care/Skincare/Toners",
  "Beauty & Personal Care/Special Personal Care/Adult Incontinence Products",
  "Beauty & Personal Care/Special Personal Care/Heat Patches",
  "Beauty & Personal Care/Special Personal Care/Ice Packs",
  "Beauty & Personal Care/Special Personal Care/Incontinence Bed Pads",
  "Beauty & Personal Care/Special Personal Care/Insect Repellents",
];

function parseArgs(argv) {
  const args = {
    template: null,
    out: "tiktok_products_100.xlsx",
    limit: 100,
    status: "Draft",
  };

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--template" && argv[i + 1]) {
      args.template = argv[++i];
    } else if (token === "--out" && argv[i + 1]) {
      args.out = argv[++i];
    } else if (token === "--limit" && argv[i + 1]) {
      const n = parseInt(argv[++i], 10);
      if (!Number.isInteger(n) || n < 1) {
        throw new Error(`Invalid --limit value: ${argv[i]}`);
      }
      args.limit = n;
    } else if (token === "--status" && argv[i + 1]) {
      args.status = argv[++i];
    }
  }

  return args;
}

async function sanityQuery(groq) {
  const url = `${SANITY_API_BASE}?query=${encodeURIComponent(groq)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Sanity API returned ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  return data.result;
}

function blocksToPlainText(blocks) {
  if (typeof blocks === "string") {
    return blocks.trim();
  }
  if (!Array.isArray(blocks)) {
    return "";
  }

  let numberCounter = 0;
  const lines = [];

  for (const block of blocks) {
    if (!block || block._type !== "block" || !Array.isArray(block.children)) {
      continue;
    }
    const text = block.children
      .map((child) => (typeof child?.text === "string" ? child.text : ""))
      .join("")
      .trim();

    if (!text) {
      numberCounter = 0;
      continue;
    }

    if (block.listItem === "bullet") {
      numberCounter = 0;
      lines.push(`• ${text}`);
    } else if (block.listItem === "number") {
      numberCounter += 1;
      lines.push(`${numberCounter}. ${text}`);
    } else {
      numberCounter = 0;
      lines.push(text);
    }
  }

  return lines.join("\n").trim();
}

function formatSanityImageUrl(rawUrl, imageObj, width, height, fit) {
  if (!rawUrl || typeof rawUrl !== "string") return "";

  try {
    const normalized = rawUrl.startsWith("//") ? `https:${rawUrl}` : rawUrl;
    const url = new URL(normalized);
    if (!url.hostname.includes("sanity.io")) {
      return encodeURI(normalized);
    }

    if (fit === "crop") {
      const match = url.pathname.match(/-(\d+)x(\d+)\.[a-zA-Z0-9]+$/);
      const imgW = match ? parseInt(match[1], 10) : 0;
      const imgH = match ? parseInt(match[2], 10) : 0;

      const crop = imageObj?.crop;
      const hotspot = imageObj?.hotspot;

      if (imgW && imgH && (crop || hotspot)) {
        const cropLeft = crop ? Math.round(crop.left * imgW) : 0;
        const cropTop = crop ? Math.round(crop.top * imgH) : 0;
        const cropRight = crop ? Math.round(crop.right * imgW) : 0;
        const cropBottom = crop ? Math.round(crop.bottom * imgH) : 0;

        const croppedW = imgW - cropLeft - cropRight;
        const croppedH = imgH - cropTop - cropBottom;

        if (crop && croppedW > 0 && croppedH > 0) {
          url.searchParams.set("rect", `${cropLeft},${cropTop},${croppedW},${croppedH}`);
        }

        if (hotspot && croppedW > 0 && croppedH > 0) {
          const fpX = crop ? (hotspot.x * imgW - cropLeft) / croppedW : hotspot.x;
          const fpY = crop ? (hotspot.y * imgH - cropTop) / croppedH : hotspot.y;
          url.searchParams.set("fp-x", fpX.toFixed(4));
          url.searchParams.set("fp-y", fpY.toFixed(4));
          url.searchParams.set("crop", "focalpoint");
        }
      }
    }

    url.searchParams.set("w", String(width));
    url.searchParams.set("h", String(height));
    url.searchParams.set("fit", fit);
    url.searchParams.set("fm", "jpg");

    return url.toString();
  } catch {
    return "";
  }
}

function isSizingGuideProduct(product) {
  const titleLower = String(product.title || "").trim().toLowerCase();
  const productId = parseInt(product.productId, 10);
  return (
    productId === 286 ||
    titleLower === "nail sizing guide" ||
    titleLower === "size guides"
  );
}

const COLOUR_MATCHERS = [
  { label: "Blush Pink", keywords: ["blushpink", "blush pink", "pink blush"] },
  { label: "Pink", keywords: ["pink", "gelpink", "galaxypink"] },
  { label: "Ruby Red", keywords: ["ruby", "rubynails"] },
  { label: "Red", keywords: ["red", "gelred", "burgundy", "rednails"] },
  { label: "Aqua Blue", keywords: ["aqua"] },
  { label: "Blue", keywords: ["blue", "gelblue", "blueaura", "bluechrome", "bluenails"] },
  { label: "Purple", keywords: ["purple", "pruple", "lavender", "lilac", "purplenails", "pruplenails", "purplestars"] },
  { label: "Green", keywords: ["green", "emerald", "greenandpink", "greennails"] },
  { label: "Brown / Mocha", keywords: ["brown", "mocha", "cocoa", "chocolate", "brownanails"] },
  { label: "Nude / Neutral", keywords: ["nude", "neutral", "sepia", "beige"] },
  { label: "Pastel", keywords: ["pastel"] },
  { label: "Black & White", keywords: ["blackwhite", "blackwhitenails"] },
  { label: "White", keywords: ["white", "whitenails"] },
  { label: "Gold", keywords: ["gold", "golden", "pinkgold"] },
  { label: "Silver", keywords: ["silver", "silvernails"] },
  { label: "Orange", keywords: ["orange"] },
  { label: "Multicolour", keywords: ["colourful", "colorful", "rainbow"] },
];

const DESIGN_MATCHERS = [
  { label: "3D Charm & Sculpted Gel Art", keywords: ["3d", "3dcharms", "3dgelnails", "3dnails"] },
  { label: "Aura Effect", keywords: ["aura", "auranails", "blueaura"] },
  { label: "Cat Eye Magnetic Shimmer", keywords: ["cat eye", "cateye", "cateyenails", "pinkcateye"] },
  { label: "Chrome / Metallic Finish", keywords: ["chrome", "metallic", "foil", "foilnailart", "bluechrome"] },
  { label: "French Tip", keywords: ["frenchtip", "french tip", "french", "pinktip"] },
  { label: "Ombré / Gradient", keywords: ["ombre", "gradient", "embre"] },
  { label: "Jelly Gloss Finish", keywords: ["jelly"] },
  { label: "Polka Dot Pattern", keywords: ["polka dot", "polkadot", "dot"] },
  { label: "Swirl Pattern", keywords: ["swirl"] },
  { label: "Floral / Botanical Art", keywords: ["floral", "flower", "bloom", "petal", "flora", "sakura", "garden", "posy", "cherryblossom"] },
  { label: "Cherry Motif", keywords: ["cherry"] },
  { label: "Bow Accent", keywords: ["bow"] },
  { label: "Heart Motif", keywords: ["heart", "pinkhearts"] },
  { label: "Star & Celestial Art", keywords: ["star", "galactic", "cosmic", "constellation", "eclipse", "orbit", "purplestars"] },
  { label: "Pearl Accents", keywords: ["pearl"] },
  { label: "Rhinestone / Gem Accents", keywords: ["rhinestone", "gem", "bling", "sparkle"] },
  { label: "Coquette Aesthetic", keywords: ["coquette"] },
  { label: "Y2K Style", keywords: ["y2k"] },
  { label: "Hand-Painted Graphic Nail Art", keywords: ["handpainted", "hand painted", "graphic", "art_nails", "art nails"] },
  { label: "Mix & Match Design", keywords: ["mix_and_match", "mix and match"] },
  { label: "Flame Motif", keywords: ["flame"] },
  { label: "Cloud Motif", keywords: ["cloud"] },
  { label: "Fruit Motif", keywords: ["fruit"] },
  { label: "Lava / Abstract Swirl", keywords: ["lava"] },
  { label: "8-Ball / Casino Motif", keywords: ["8ball", "casino", "jackpot"] },
];

function extractMatchedLabels(product, matchers) {
  const rawSources = [
    String(product.title || ""),
    String(product.collection || ""),
    ...(Array.isArray(product.tags) ? product.tags.map((t) => String(t || "")) : []),
  ];

  const normalizedPhrases = rawSources
    .map((s) => s.toLowerCase().trim())
    .filter(Boolean);
  const collapsedPhrases = normalizedPhrases.map((s) => s.replace(/[\s_-]+/g, ""));
  const wordTokens = new Set(
    normalizedPhrases
      .flatMap((s) => s.split(/[^a-z0-9]+/))
      .filter(Boolean)
  );

  const matched = [];
  for (const entry of matchers) {
    const hit = entry.keywords.some((kw) => {
      const kwNorm = kw.toLowerCase().trim();
      const kwCollapsed = kwNorm.replace(/[\s_-]+/g, "");

      if (wordTokens.has(kwNorm) || wordTokens.has(kwCollapsed)) {
        return true;
      }

      if (kwNorm.includes(" ")) {
        return normalizedPhrases.some((p) => p.includes(kwNorm));
      }

      // Allow safe matching inside concatenated nail tags (e.g. "rednails", "gelblue", "polkadotnails")
      return (
        collapsedPhrases.some((p) => {
          if (kwCollapsed.length <= 3) {
            return (
              p === kwCollapsed ||
              p.startsWith(`${kwCollapsed}nail`) ||
              p.startsWith(`${kwCollapsed}tip`) ||
              p.startsWith(`${kwCollapsed}gel`) ||
              p.startsWith(`${kwCollapsed}charm`) ||
              p.startsWith(`${kwCollapsed}art`) ||
              p.startsWith(`${kwCollapsed}dot`) ||
              p.startsWith(`${kwCollapsed}s`) && p === `${kwCollapsed}s` ||
              p === `gel${kwCollapsed}` ||
              p.includes(`_${kwCollapsed}`)
            );
          }
          return p.includes(kwCollapsed);
        }) ||
        normalizedPhrases.some((p) => {
          const escaped = kwNorm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i").test(p);
        })
      );
    });

    if (hit) {
      matched.push(entry.label);
    }
  }

  return matched;
}

function buildProductAttributesSummary(product) {
  const colours = extractMatchedLabels(product, COLOUR_MATCHERS);
  const colourSet = new Set(colours);

  // Deduplicate specific vs generic colours
  if (colourSet.has("Blush Pink")) colourSet.delete("Pink");
  if (colourSet.has("Ruby Red")) colourSet.delete("Red");
  if (colourSet.has("Aqua Blue")) colourSet.delete("Blue");
  if (colourSet.has("Black & White")) colourSet.delete("White");

  const finalColours = colours.filter((c) => colourSet.has(c));
  const designs = extractMatchedLabels(product, DESIGN_MATCHERS);

  return {
    colourSummary:
      finalColours.length > 0
        ? finalColours.join(", ")
        : "As pictured in the product images (images 1–3)",
    designSummary:
      designs.length > 0
        ? designs.join(", ")
        : "Handcrafted custom nail art design as shown in the product images",
  };
}

function buildProductTitle({ finalDesignTitle, isSingle }) {
  if (isSingle) {
    return "Nail Sizing Guide Kit by JuiceGels | Press-On Nail Measuring Tool";
  }
  return `${finalDesignTitle} by JuiceGels | Handmade Press-On Gel Nails`;
}

function buildProductDescription({ product, finalDesignTitle, modelCode, isSingle }) {
  if (isSingle) {
    return [
      "Nail Sizing Guide Kit by JuiceGels | Press-On Nail Measuring Tool",
      "",
      "Find your exact JuiceGels press-on nail fit at home before ordering your custom nail sets. This complete sizing kit lets you accurately measure each natural nail from sidewall to sidewall so every handmade set fits comfortably and securely.",
      "",
      "PRODUCT SPECIFICATIONS",
      "• Brand: JuiceGels",
      `• Model: Press-On Nail Sizing Guide Kit (${modelCode})`,
      "• Material: Clear salon-grade soft gel sample nail tips with printed sizing record card",
      "• Quantity: 1 complete numbered sample tip set (sizes 0–9) + 1 printed sizing guide record card",
      "• Colour & Design: Clear transparent sample nail tips for accurate natural nail visibility (as shown in product images)",
      "• Compatibility: Suitable for measuring natural nail widths across all 10 fingers",
      "",
      "WHAT'S INCLUDED IN THE BOX",
      "• 1x Full Numbered Sample Nail Tip Sizing Strip (sizes 0–9)",
      "• 1x JuiceGels Printed Nail Sizing Record Card",
      "",
      "HOW TO USE",
      "1. Place each numbered sample nail tip gently over your natural nail from sidewall to sidewall (do not press flat if it pinches; if between sizes, choose the larger size).",
      "2. Write down the matching number for each finger on the included sizing card.",
      "3. Share your recorded sizes with us via TikTok Shop chat when ordering any JuiceGels nail set so we can handcraft your exact fit.",
      "",
      "CARE & STORAGE",
      "• Reusable for checking your nail sizes anytime. Keep clean and store flat in its packaging away from heat.",
    ].join("\n");
  }

  const { colourSummary, designSummary } = buildProductAttributesSummary(product);
  const collectionName = product.collection ? String(product.collection).trim() : "";
  const collectionLine = collectionName ? `• Collection: ${collectionName}` : null;

  return [
    `${finalDesignTitle} by JuiceGels | Handmade Press-On Gel Nails`,
    "",
    `Elevate your manicure in minutes with the JuiceGels ${finalDesignTitle} press-on gel nail set. Every set is individually handcrafted to order in the UK for a durable, salon-quality finish without the salon appointment.`,
    "",
    "DESIGN & COLOUR DETAILS",
    `• Design Style: ${designSummary}`,
    `• Colour Palette: ${colourSummary}`,
    ...(collectionLine ? [collectionLine] : []),
    "• Visual Reference: Please view all product images (images 1–3) for the exact artwork, finish, shape/length comparisons, and sizing guide.",
    "",
    "PRODUCT SPECIFICATIONS",
    "• Brand: JuiceGels",
    `• Model / Design: ${finalDesignTitle} (${modelCode})`,
    "• Material: Salon-grade soft gel full-cover nail tips finished with UV/LED gel polish and glossy protective top coat",
    "• Quantity: 10 handmade press-on nails (1 complete full set for both hands) plus 4-piece application prep kit",
    "• Available Shapes (select variation): Square, Oval, Stiletto, Coffin, Almond",
    "• Available Lengths (select variation): Short, Medium, Long",
    "• Reusability: Reusable multiple times when applied, removed, and stored in the original case",
    "",
    "WHAT'S INCLUDED IN THE BOX",
    "• 1x Handmade Press-On Gel Nail Set (10 nails in your chosen shape & length)",
    "• 1x Mini Nail File",
    "• 1x Wooden Cuticle Pusher",
    "• 1x Mini Buffer Block",
    "• 1x Nail Glue",
    "",
    "SIZING & FIT GUIDE",
    "• Refer to the Nail Length & Coin Measurement Guide in product images 2–3 to choose your ideal shape, length, and nail bed sizes.",
    "• For the most accurate fit, use a JuiceGels Press-On Nail Sizing Guide Kit (JG-0286) or measure each natural nail sidewall-to-sidewall and message us your sizes via TikTok Shop chat after ordering.",
    "",
    "APPLICATION, WEAR TIME & REMOVAL",
    "• Prep: Wash hands, push back cuticles, lightly buff natural nails, and ensure nails are clean and completely dry.",
    "• Wear Time: Typically 1–3 weeks with the included nail glue (or 1–7 days if using adhesive tabs). Avoid water and oils for 1–2 hours after gluing.",
    "• Safe Removal: Never force or pull nails off. Soak hands in warm soapy water with a few drops of oil for 10–15 minutes, then gently lift edges with the wooden cuticle stick. Clean and store nails dry in their case to re-wear.",
    "",
    "CARE & SAFETY",
    "• Keep nail glue out of reach of children and avoid contact with skin and eyes. Store in a cool, dry place away from direct heat.",
  ].join("\n");
}

function getSkuQuantity(shape, length, isSingle) {
  if (isSingle) {
    return TOTAL_STOCK_PER_PRODUCT;
  }
  const popularShortOrMedium =
    (shape === "Square" || shape === "Oval" || shape === "Coffin" || shape === "Almond") &&
    (length === "Short" || length === "Medium");
  const popularLong = (shape === "Almond" || shape === "Coffin") && length === "Long";
  return popularShortOrMedium || popularLong ? 2 : 1;
}

function makeSkuRow({
  productName,
  description,
  mainImage,
  image2,
  image3,
  isSingle,
  shape,
  length,
  price,
  quantity,
  sellerSku,
  status,
}) {
  const row = new Array(57).fill("");
  row[0] = CATEGORY_VALUE; // A (1)
  row[1] = BRAND_VALUE; // B (2)
  row[2] = productName; // C (3)
  row[3] = description; // D (4)
  row[4] = mainImage; // E (5)
  row[5] = image2; // F (6)
  row[6] = image3; // G (7)
  // H..O (8..15) blank
  row[15] = isSingle ? "" : "Shape"; // P (16)
  row[16] = isSingle ? "" : shape; // Q (17)
  row[17] = ""; // R (18)
  row[18] = isSingle ? "" : "Length"; // S (19)
  row[19] = isSingle ? "" : length; // T (20)
  // U..V (21..22) blank
  row[22] = PARCEL_WEIGHT_G; // W (23)
  row[23] = PARCEL_LENGTH_CM; // X (24)
  row[24] = PARCEL_WIDTH_CM; // Y (25)
  row[25] = PARCEL_HEIGHT_CM; // Z (26)
  row[26] = ""; // AA (27)
  row[27] = price; // AB (28)
  row[28] = quantity; // AC (29)
  row[29] = sellerSku; // AD (30)
  // AE..AL (31..38) blank
  // AM..AV (39..48) MUST remain blank (Forbid in HiddenStyle)
  // AW (49) blank
  row[49] = CONTAINS_BATTERIES; // AX (50)
  // AY..BD (51..56) blank
  row[56] = status; // BE (57)
  return row;
}

function populateSheetFromRows(sheet, rows) {
  for (const row of rows) {
    sheet.addRow(row);
  }
}

function buildFreshWorkbook(skuRows) {
  const wb = new ExcelJS.Workbook();
  wb.creator = "JuiceGels TikTok Export Script";
  wb.created = new Date();

  // 1. Template
  const templateSheet = wb.addWorksheet("Template", {
    views: [{ state: "frozen", ySplit: 6 }],
  });
  templateSheet.addRow(TEMPLATE_ROW_1);
  templateSheet.addRow(TEMPLATE_ROW_2);
  templateSheet.addRow(TEMPLATE_ROW_3);
  templateSheet.addRow(TEMPLATE_ROW_4);
  templateSheet.addRow(TEMPLATE_ROW_5);
  templateSheet.addRow(TEMPLATE_ROW_6);
  templateSheet.mergeCells("X5:Z5");

  // Header styling for Row 3 (matching black header fill)
  const row3 = templateSheet.getRow(3);
  for (let col = 1; col <= 57; col++) {
    const cell = row3.getCell(col);
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF000000" },
    };
    cell.font = { color: { argb: "FFFFFFFF" }, bold: true };
  }

  for (const r of skuRows) {
    templateSheet.addRow(r);
  }

  // 2. Instruction
  const instructionSheet = wb.addWorksheet("Instruction");
  populateSheetFromRows(instructionSheet, INSTRUCTION_ROWS);
  instructionSheet.mergeCells("A4:C4");
  instructionSheet.mergeCells("A5:C5");
  instructionSheet.mergeCells("C13:C14");

  // 3. Image
  const imageSheet = wb.addWorksheet("Image");
  populateSheetFromRows(imageSheet, IMAGE_SHEET_ROWS);
  imageSheet.mergeCells("B2:B25");
  imageSheet.mergeCells("A27:A40");

  // 4. Example
  const exampleSheet = wb.addWorksheet("Example");
  populateSheetFromRows(exampleSheet, EXAMPLE_SHEET_ROWS);
  exampleSheet.mergeCells("A4:A5");
  exampleSheet.mergeCells("A7:A10");

  // 5. HiddenStyle (hidden)
  const hiddenStyleSheet = wb.addWorksheet("HiddenStyle", { state: "hidden" });
  const hsRow = hiddenStyleSheet.getRow(1);
  for (const [colLetter, value] of Object.entries(HIDDEN_STYLE_MAP)) {
    hsRow.getCell(colLetter).value = value;
  }

  // 6. HiddenAttr (hidden)
  const hiddenAttrSheet = wb.addWorksheet("HiddenAttr", { state: "hidden" });
  populateSheetFromRows(hiddenAttrSheet, HIDDEN_ATTR_ROWS);

  // 7. SpecialProductListingType (hidden)
  const specialSheet = wb.addWorksheet("SpecialProductListingType", { state: "hidden" });
  specialSheet.addRow(["Fixed price", 2]);
  specialSheet.addRow(["Fixed price and LIVE auction", 3]);

  // 8. TemplateConfig (hidden)
  const configSheet = wb.addWorksheet("TemplateConfig", { state: "hidden" });
  configSheet.addRow(TEMPLATE_ROW_1);
  configSheet.addRow(TEMPLATE_ROW_2);
  configSheet.addRow([]);
  configSheet.addRow([]);
  configSheet.addRow([]);
  configSheet.addRow([
    JSON.stringify({
      main_locale: "",
      hit_new_process: true,
      log_id: TEMPLATE_LOG_ID,
      skip_inventory_column: false,
      edit_tab: "Undefined",
    }),
  ]);

  // 9. Category (hidden)
  const categorySheet = wb.addWorksheet("Category", { state: "hidden" });
  categorySheet.addRow([CATEGORY_VALUE, CATEGORY_ID]);

  // 10. Brand (hidden)
  const brandSheet = wb.addWorksheet("Brand", { state: "hidden" });
  brandSheet.addRow(["No brand", ""]);
  brandSheet.addRow([BRAND_VALUE, BRAND_ID]);

  // 11. ShippingInsurance (hidden)
  wb.addWorksheet("ShippingInsurance", { state: "hidden" });

  // 12. Condition (hidden)
  wb.addWorksheet("Condition", { state: "hidden" });

  // 13. Unavailable categories (visible)
  const unavailableSheet = wb.addWorksheet("Unavailable categories");
  for (const line of UNAVAILABLE_CATEGORIES) {
    unavailableSheet.addRow([line]);
  }

  return wb;
}

async function injectIntoExistingTemplate(templatePath, skuRows) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(templatePath);
  const templateSheet = wb.getWorksheet("Template");
  if (!templateSheet) {
    throw new Error(`Workbook "${templatePath}" does not contain a "Template" sheet.`);
  }

  // Clear existing rows >= 7
  const totalRows = templateSheet.rowCount;
  if (totalRows >= 7) {
    templateSheet.spliceRows(7, totalRows - 6);
  }

  for (const r of skuRows) {
    templateSheet.addRow(r);
  }

  return wb;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  console.log(`Fetching Sanity catalog (${SANITY_PROJECT_ID}/${SANITY_DATASET})...`);

  const productsQuery =
    '*[_type == "product" && !(_id in path("drafts.**"))] | order(orderRank asc) { _id, productId, title, price, description, orderRank, "imageUrl": image.asset->url, "image2Url": image2.asset->url, "image3Url": image3.asset->url, image { hotspot, crop }, image2 { hotspot, crop }, image3 { hotspot, crop }, tags, "collection": coalesce(collection->title, *[_type == "collection" && references(^._id) && !(_id in path("drafts.**"))][0].title, collection) }';
  const trendingQuery =
    '*[_type == "trendingDesigns" && _id == "trendingDesigns"][0] { "ids": products[]->_id }';

  const [allProducts, trendingDoc] = await Promise.all([
    sanityQuery(productsQuery),
    sanityQuery(trendingQuery),
  ]);

  if (!Array.isArray(allProducts) || allProducts.length < args.limit) {
    throw new Error(
      `Expected at least ${args.limit} published products in Sanity, received ${allProducts?.length ?? 0}.`
    );
  }

  const byId = new Map(allProducts.map((p) => [p._id, p]));
  const trendingIds = Array.isArray(trendingDoc?.ids) ? trendingDoc.ids : [];

  const selected = [];
  const selectedIds = new Set();

  // Priority 1: Trending designs
  for (const id of trendingIds) {
    if (selected.length >= args.limit) break;
    const prod = byId.get(id);
    if (prod && !selectedIds.has(prod._id)) {
      selected.push({ product: prod, reason: "trending" });
      selectedIds.add(prod._id);
    }
  }

  // Priority 2: Sizing guide
  const sizingGuide = allProducts.find((p) => isSizingGuideProduct(p));
  if (sizingGuide && !selectedIds.has(sizingGuide._id) && selected.length < args.limit) {
    selected.push({ product: sizingGuide, reason: "sizing_guide" });
    selectedIds.add(sizingGuide._id);
  }

  // Priority 3: Website order (orderRank asc)
  for (const prod of allProducts) {
    if (selected.length >= args.limit) break;
    if (!selectedIds.has(prod._id)) {
      selected.push({ product: prod, reason: "order_rank" });
      selectedIds.add(prod._id);
    }
  }

  const deferred = allProducts
    .filter((p) => !selectedIds.has(p._id))
    .map((p) => ({
      _id: p._id,
      productId: p.productId,
      title: String(p.title || "").trim(),
      price: Number(p.price) || 0,
      orderRank: p.orderRank || "",
      collection: p.collection || null,
    }));

  // Disambiguate duplicate product titles
  const titleCounts = new Map();
  const disambiguatedTitles = [];
  const skuRows = [];
  const includedSummary = [];
  const usedSkus = new Set();

  for (const entry of selected) {
    const p = entry.product;
    const baseTitle = String(p.title || "").trim() || `JuiceGels Set ${p.productId}`;
    const key = baseTitle.toLowerCase();
    const seenCount = titleCounts.get(key) || 0;
    titleCounts.set(key, seenCount + 1);

    const finalDesignTitle = seenCount === 0 ? baseTitle : `${baseTitle} (${seenCount + 1})`;
    if (seenCount > 0) {
      disambiguatedTitles.push({
        originalTitle: baseTitle,
        finalTitle: finalDesignTitle,
        productId: p.productId,
        _id: p._id,
      });
    }

    const productId = parseInt(p.productId, 10);
    if (Number.isNaN(productId) || productId < 1) {
      throw new Error(`Product "${finalDesignTitle}" has invalid productId: ${p.productId}`);
    }

    const isSingle = isSizingGuideProduct(p);
    const modelCode = `JG-${String(productId).padStart(4, "0")}`;
    const productTitle = buildProductTitle({
      finalDesignTitle,
      modelCode,
      isSingle,
    });

    if (productTitle.length >= 255) {
      throw new Error(`Product title exceeds 254 characters: "${productTitle}"`);
    }

    const description = buildProductDescription({
      product: p,
      finalDesignTitle,
      modelCode,
      isSingle,
    });

    const mainImage = formatSanityImageUrl(p.imageUrl, p.image, 1000, 1000, "crop");
    if (!mainImage) {
      throw new Error(`Product "${productTitle}" (productId=${p.productId}) is missing a valid main_image URL.`);
    }

    const image2 = formatSanityImageUrl(p.image2Url, p.image2, 1000, 1000, "max") || FALLBACK_IMAGE_2;
    const image3 = formatSanityImageUrl(p.image3Url, p.image3, 1000, 1000, "max") || FALLBACK_IMAGE_3;

    const price = Number(parseFloat(p.price).toFixed(2));
    if (!Number.isFinite(price) || price <= 0) {
      throw new Error(`Product "${productTitle}" has invalid price: ${p.price}`);
    }

    let skuCountForProduct = 0;
    let totalStockForProduct = 0;

    if (isSingle) {
      const sellerSku = `JUICEGELS-${String(productId).padStart(4, "0")}`;
      if (usedSkus.has(sellerSku)) {
        throw new Error(`Duplicate SKU collision detected: ${sellerSku} for "${productTitle}"`);
      }
      usedSkus.add(sellerSku);

      const qty = getSkuQuantity("", "", true);
      skuRows.push(
        makeSkuRow({
          productName: productTitle,
          description,
          mainImage,
          image2,
          image3,
          isSingle: true,
          shape: "",
          length: "",
          price,
          quantity: qty,
          sellerSku,
          status: args.status,
        })
      );
      skuCountForProduct = 1;
      totalStockForProduct += qty;
    } else {
      DEFAULT_SHAPES.forEach((shape, sIdx) => {
        DEFAULT_LENGTHS.forEach((length, lIdx) => {
          const offset = sIdx * 3 + lIdx;
          const sellerSku = `JUICEGELS-${String(productId + offset).padStart(4, "0")}`;
          if (usedSkus.has(sellerSku)) {
            throw new Error(`Duplicate SKU collision detected: ${sellerSku} for "${productTitle}"`);
          }
          usedSkus.add(sellerSku);

          const qty = getSkuQuantity(shape, length, false);
          skuRows.push(
            makeSkuRow({
              productName: productTitle,
              description,
              mainImage,
              image2,
              image3,
              isSingle: false,
              shape,
              length,
              price,
              quantity: qty,
              sellerSku,
              status: args.status,
            })
          );
          skuCountForProduct += 1;
          totalStockForProduct += qty;
        });
      });
    }

    if (totalStockForProduct !== TOTAL_STOCK_PER_PRODUCT) {
      throw new Error(
        `Stock cap mismatch for "${productTitle}": expected ${TOTAL_STOCK_PER_PRODUCT}, got ${totalStockForProduct}`
      );
    }

    includedSummary.push({
      _id: p._id,
      productId,
      modelCode,
      title: productTitle,
      originalTitle: baseTitle,
      price,
      reason: entry.reason,
      skuCount: skuCountForProduct,
      totalStockPerProduct: totalStockForProduct,
      orderRank: p.orderRank || "",
      collection: p.collection || null,
    });
  }

  let wb;
  if (args.template) {
    const resolvedTemplate = path.resolve(args.template);
    console.log(`Injecting ${skuRows.length} SKU rows into template copy: ${resolvedTemplate}`);
    wb = await injectIntoExistingTemplate(resolvedTemplate, skuRows);
  } else {
    console.log(`Building standalone V5.0.2 workbook with ${skuRows.length} SKU rows...`);
    wb = buildFreshWorkbook(skuRows);
  }

  const outPath = path.resolve(args.out);
  await wb.xlsx.writeFile(outPath);

  const scratchDir = path.resolve("scratch");
  fs.mkdirSync(scratchDir, { recursive: true });
  const summaryPath = path.join(scratchDir, "tiktok_100_summary.json");
  const summary = {
    generatedAt: new Date().toISOString(),
    outputFile: outPath,
    templateUsed: args.template ? path.resolve(args.template) : null,
    status: args.status,
    stockCapPerProduct: TOTAL_STOCK_PER_PRODUCT,
    totalSanityProducts: allProducts.length,
    includedCount: includedSummary.length,
    skuRowCount: skuRows.length,
    deferredCount: deferred.length,
    disambiguatedTitles,
    included: includedSummary,
    deferred,
  };
  fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2), "utf8");

  console.log(`Done!`);
  console.log(`- Workbook: ${outPath}`);
  console.log(`- Summary:  ${summaryPath}`);
  console.log(`- Included: ${includedSummary.length} listings (${skuRows.length} SKU rows)`);
  console.log(`- Deferred: ${deferred.length} listings`);
  console.log(`- Stock cap: ${TOTAL_STOCK_PER_PRODUCT} units/product (${includedSummary.length * TOTAL_STOCK_PER_PRODUCT} total)`);
  if (disambiguatedTitles.length > 0) {
    console.log(`- Disambiguated titles: ${disambiguatedTitles.map((d) => `${d.originalTitle} -> ${d.finalTitle} (ID ${d.productId})`).join(", ")}`);
  }
}

main().catch((err) => {
  console.error("Failed to generate TikTok listings workbook:", err);
  process.exit(1);
});
