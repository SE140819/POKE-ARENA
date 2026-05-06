from gradio_client import Client

client = Client("microsoft/TRELLIS", verbose=False)
print(client.view_api(return_format="str"))
