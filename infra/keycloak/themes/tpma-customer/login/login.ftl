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
        <span class="text-sm font-normal text-gray-500">Customer Portal</span>
      </div>

      <div class="w-full bg-white rounded-lg shadow border border-gray-200 sm:max-w-md">
        <div class="p-6 space-y-4 md:space-y-6 sm:p-8">
          <h1 class="text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl">
            Sign in to your account
          </h1>

          <#if message?has_content && (message.type != 'warning' || !isAppInitiatedAction??)>
            <div class="p-3 text-sm rounded-lg border <#if message.type == 'error'>bg-red-50 text-red-800 border-red-200<#else>bg-blue-50 text-blue-800 border-blue-200</#if>" role="alert">
              ${kcSanitize(message.summary)?no_esc}
            </div>
          </#if>

          <form class="space-y-4 md:space-y-6" action="${url.loginAction}" method="post">
            <div>
              <label for="username" class="block mb-2 text-sm font-medium text-gray-900">
                Username or email
              </label>
              <input
                type="text"
                name="username"
                id="username"
                value="${(login.username!'')}"
                autocomplete="username"
                autofocus
                required
                class="bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-blue-600 block w-full p-2.5"
              />
            </div>

            <div>
              <label for="password" class="block mb-2 text-sm font-medium text-gray-900">
                Password
              </label>
              <input
                type="password"
                name="password"
                id="password"
                autocomplete="current-password"
                required
                class="bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-blue-600 block w-full p-2.5"
              />
            </div>

            <#if realm.rememberMe && !usernameHidden??>
              <div class="flex items-center">
                <input
                  id="rememberMe"
                  name="rememberMe"
                  type="checkbox"
                  <#if login.rememberMe??>checked</#if>
                  class="w-4 h-4 border border-gray-300 rounded bg-gray-50 focus:ring-2 focus:ring-blue-300"
                />
                <label for="rememberMe" class="ml-2 text-sm text-gray-600">
                  Remember me
                </label>
              </div>
            </#if>

            <button
              type="submit"
              class="w-full text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center cursor-pointer"
            >
              Sign in
            </button>
          </form>
          <#if realm.password && realm.registrationAllowed && !registrationDisabled??>
            <p>
              New here? <a href="${url.registrationUrl}">Create an account</a>
            </p>
          </#if>
        </div>
      </div>
    </div>
  </section>
</body>
</html>
