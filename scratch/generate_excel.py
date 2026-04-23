import pandas as pd
import io

csv_data = """invoice_number,date,due_date,customer_name,mobile,gst_type,payment_mode,amount_paid,subtotal,tax_amount,grand_total,tds_amount,balance_due,status,remark,terms,item_name,item_description,hsn,qty,unit,price,discount,item_gst,item_taxable_amount,item_total_amount
INV-2026-001,2026-04-11,2026-04-25,Sample Client Ltd,9876543210,EXC,Cash,1000,2500,450,2950,0,1950,confirmed,Bulk Order,Net 15 Days,Office Desk,Ergonomic high-back,9403,1,Nos,1500,0,18,1500,1770
INV-2026-001,2026-04-11,2026-04-25,Sample Client Ltd,9876543210,EXC,Cash,1000,2500,450,2950,0,1950,confirmed,Bulk Order,Net 15 Days,Office Chair,Swivel chair with mesh,9401,1,Nos,1000,0,18,1000,1180
INV-2026-002,2026-04-12,2026-04-12,Global Trade Corp,9988776655,INC,Bank,11800,10000,1800,11800,0,0,confirmed,Monthly Supply,Due on Receipt,Steel Pipes,Grade A seamless,7304,50,Meters,200,0,18,8474.58,10000"""

df = pd.read_csv(io.StringIO(csv_data))
df.to_excel("d:/Sahil Rajput/Documents/Coding By Sahil/the-gst-biller/public/templates/invoice_template.xlsx", index=False)
print("Excel template generated successfully.")
