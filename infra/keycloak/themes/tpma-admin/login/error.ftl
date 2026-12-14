<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Sign in — TPMA</title>
  <link rel="stylesheet" href="${url.resourcesPath}/css/styles.css" />
</head>
<body class="bg-gray-50 text-gray-900 antialiased">
  <section class="bg-gray-50">
    <div class="flex flex-col items-center justify-center px-6 py-8 mx-auto min-h-screen lg:py-0">
      <div class="flex items-center gap-2 mb-6 text-2xl font-semibold text-gray-900">
        <span>TPMA</span>
        <span class="text-sm font-normal text-gray-500">Admin Portal</span>
      </div>

      <div class="w-full bg-white rounded-lg shadow border border-gray-200 sm:max-w-md">
        <div class="p-6 space-y-4 md:space-y-6 sm:p-8">
          <h1 class="text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl">
            You could not be logged in
          </h1>

          <#if message?has_content && (message.type != 'warning' || !isAppInitiatedAction??)>
            <div class="p-3 text-sm rounded-lg border <#if message.type == 'error'>bg-red-50 text-red-800 border-red-200<#else>bg-blue-50 text-blue-800 border-blue-200</#if>" role="alert">
              ${kcSanitize(message.summary)?no_esc}
            </div>
          </#if>

<a href="http://localhost:4200">Go to the customer portal</a>

        </div>
      </div>
    </div>
  </section>
</body>
</html>
